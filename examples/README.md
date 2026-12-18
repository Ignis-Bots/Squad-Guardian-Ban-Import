# Examples

Every ban you send with a live key is real; while you build, use a
[test key](../README.md#testing-with-a-test-key), which stores no bans.
[`bans.example.json`](bans.example.json) has placeholder player IDs, so
Guardian refuses it until you replace them. Put your real bans in their place.

These commands are for bash or zsh.

Put your import key in an environment variable first, so it stays out of
your shell history. Paste your key and press Enter; nothing is shown:

```bash
read -rs GUARDIAN_API_KEY && export GUARDIAN_API_KEY
```

## curl (up to 50 bans)

Save the bans as `bans.json`, shaped like
[`bans.example.json`](bans.example.json), then:

```bash
printf 'Authorization: Bearer %s\n' "$GUARDIAN_API_KEY" |
  curl -sS --max-time 30 -w '\nHTTP %{http_code}\n' \
    -H @- -H "Content-Type: application/json" \
    --data-binary @bans.json \
    "https://api.guardianonlybans.com/v1/bans/import"
```

This passes the key to curl through standard input, so it does not show in
the process list. It needs curl 7.55.0 or newer.

## Node.js (any number of bans)

[`import-bans.mjs`](import-bans.mjs) needs a supported Node.js release and
nothing else:

```bash
node import-bans.mjs bans.json
```

It splits the bans into requests of at most 50 bans and 250,000 bytes, sends
at most one request every 2.1 seconds, and retries rate limits, server errors
and network failures with backoff. It prints how many bans in each request
were queued, recorded or duplicate.

It stops at the first request Guardian refuses and prints Guardian's answer
with the range of bans in that request; in a `400`, `bans.3` means the fourth
ban of that request. If Guardian answers `import_backlog_full`, wait, then
run the same file again; Guardian answers `duplicate` for bans it already has.
