// Sends bans to Guardian in batches of at most 50 bans and 250,000 bytes, at
// most one request every 2.1 seconds (the limit is 30 a minute), retrying
// rate limits, server errors and network failures with backoff. No
// dependencies.
//
//   node import-bans.mjs bans.json      (set GUARDIAN_API_KEY first)
//
// bans.json holds { "bans": [ ... ] } with any number of bans. Running the
// same file again is safe: Guardian answers "duplicate" for bans it already
// has.

import { readFile } from "node:fs/promises";

const baseUrl = "https://api.guardianonlybans.com";
const batchSize = 50;
const batchBytes = 250_000; // the API refuses bodies over 262,144 bytes
const maximumAttempts = 6;
const minimumGapMs = 2_100;

const key = process.env.GUARDIAN_API_KEY;
if (!key) throw new Error("Set GUARDIAN_API_KEY");
const file = process.argv[2];
if (!file) throw new Error("Usage: node import-bans.mjs <bans.json>");

// replace() drops the byte-order mark some Windows editors put first.
const text = (await readFile(file, "utf8")).replace(/^\uFEFF/, "");
const { bans } = JSON.parse(text);
if (!Array.isArray(bans))
  throw new Error('The file must hold { "bans": [ ... ] }');
const totals = { duplicate: 0, queued: 0, recorded: 0 };
let lastRequestAt = 0;

for (let start = 0, end; start < bans.length; start = end) {
  // Up to 50 bans, fewer when long notes would make the body too large.
  let bytes = 10;
  for (end = start; end < bans.length && end - start < batchSize; end++) {
    bytes += Buffer.byteLength(JSON.stringify(bans[end])) + 1;
    if (bytes > batchBytes && end > start) break;
  }
  const batch = bans.slice(start, end);
  const range = `bans ${start + 1}-${start + batch.length}`;
  const body = await send(batch, range);
  for (const result of body.data.results) totals[result.status] += 1;
  console.log(
    `${range}:`,
    `${body.data.queued} queued, ${body.data.recorded} recorded,`,
    `${body.data.duplicates} duplicate`,
  );
}
console.log("done:", totals);

async function send(batch, range) {
  for (let attempt = 1; ; attempt++) {
    await sleep(lastRequestAt + minimumGapMs - Date.now());
    lastRequestAt = Date.now();
    let response;
    try {
      response = await fetch(`${baseUrl}/v1/bans/import`, {
        body: JSON.stringify({ bans: batch }),
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        signal: AbortSignal.timeout(30_000),
      });
      if (response.status === 202) return await response.json();
    } catch (error) {
      // A timeout or network error: resending is safe, because a ban ID that
      // already arrived answers "duplicate".
      if (attempt >= maximumAttempts) throw error;
      await sleep(backoff(attempt));
      continue;
    }

    const text = await response.text();
    if (text.includes('"import_backlog_full"')) {
      throw new Error(
        `${range}: Guardian is still sending your earlier bans. Wait, then ` +
          `run the same file again. ${text}`,
      );
    }
    const retryable = response.status === 429 || response.status >= 500;
    if (!retryable || attempt >= maximumAttempts) {
      // In a 400, "bans.3" is the 4th ban of this batch, not of the file.
      throw new Error(
        `${range}: Guardian answered ${response.status}: ${text}`,
      );
    }
    const retryAfter = Number(response.headers.get("retry-after")) * 1_000;
    await sleep(Math.max(backoff(attempt), retryAfter || 0));
  }
}

function backoff(attempt) {
  // Exponential backoff with jitter: 1-2 s, 2-4 s, 4-8 s, 8-16 s, 16-32 s.
  const base = 2 ** attempt * 1_000;
  return base / 2 + Math.random() * (base / 2);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)));
}
