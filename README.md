# Squad Guardian ban import

How partner organizations send their bans to Squad Guardian through the API.
Cheating bans become Guardian shared bans, credited to your organization.
Guardian keeps a record of every ban you send with a live key.

- Endpoint: `POST https://api.guardianonlybans.com/v1/bans/import`
- Machine-readable contract: [`openapi.json`](openapi.json) (OpenAPI 3.1)
- Examples: [`examples/`](examples)
- Keys: [apply in the Guardian Discord](#getting-an-import-key), as your
  organization's owner or for a community that is new to Guardian
- Questions: ask Guardian staff in the Guardian Discord

Every ban you send with a live key is real. To try your integration first, use
a [test key](#testing-with-a-test-key).

## Contents

- [Getting an import key](#getting-an-import-key)
- [Testing with a test key](#testing-with-a-test-key)
- [Sending bans](#sending-bans)
- [Which bans are shared](#which-bans-are-shared)
- [What you get back](#what-you-get-back)
- [Sending again](#sending-again)
- [Errors](#errors)
- [Limits and good behaviour](#limits-and-good-behaviour)

## Getting an import key

You apply for keys in the Guardian Discord. If your community is already a
Guardian partner, its owner applies: the Discord account Guardian has on record
as the owner of the active partner organization. Administrators should ask the
owner. If your community is not a Guardian partner yet, you can apply for an
organization and its keys together; see
[If your community is new to Guardian](#if-your-community-is-new-to-guardian).

1. Run `/myguardian request-api-key` in the Guardian Discord, or press
   **Apply for an API key** where Guardian staff have posted the panel.
2. Fill in the form: the organization (if you own more than one), which keys
   you need (a **live import key**, a **test key**, or both), a label for the
   key, and what it will be used for. An organization can have one open
   application at a time: from when you apply until it is declined, the key
   is shown, or 7 days pass after approval. So ask for every key you need in
   the same application.
3. Guardian staff review it. Until then, stay in the Guardian Discord, allow
   direct messages from its members, and don't block the Guardian bot: staff
   cannot approve an application Guardian cannot DM you about. If they
   decline, or withdraw an approval before you show the key, Guardian DMs you
   the reason.
4. If they approve, Guardian sends you a DM with a **Show my key** button
   (**Show my keys** if you asked for both). The button works for 7 days from
   approval (the DM says until when); after that, apply again.
5. Press it when you are ready to copy the key. You must still be the owner,
   and the organization active. Guardian creates the key (or keys) at that
   moment, shows them once, only to you, and removes the button from the DM.
   Discord removes the message with the keys when you dismiss it or restart
   the app, so copy them straight into your secret store.

If you cannot use the form, ask Guardian staff.

- Guardian keeps only a one-way hash of the key, so a lost key cannot be shown
  again: ask Guardian staff to revoke it, then apply for a new one.
- Live keys start with `sg_live_`, test keys with `sg_test_`. Only a key made
  for importing can import, and a key's permissions cannot be changed later;
  apply for a new key instead.
- Keys do not expire. They stop working when Guardian staff revoke them or
  your organization is disabled.
- If a key may have leaked, ask Guardian staff to revoke it at once.
- Revoking a key also cancels its bans that Guardian has not sent yet, when
  Guardian reaches them in its queue. Until then, sending them again answers
  `duplicate` and changes nothing, so send them again later with a new key.
- Keep keys in a secret store or environment variable. Never put them in
  source control, URLs, screenshots or logs.

### If your community is new to Guardian

If you do not own an active Guardian organization, the same button or command
opens two forms instead of one:

1. The first form asks about your community: its name, a permanent Discord
   invite to it, its BattleMetrics organization ID (optional: the number at
   the end of your organization's URL on `battlemetrics.com/rcon/orgs`), and,
   optionally, the Discord user IDs of anyone else who needs Guardian access,
   one per line. Then press **Continue**.
2. The second form asks about the keys, as above. Send it within 30 minutes:
   Guardian keeps your first answers only that long, or less if Guardian
   restarts. Nothing is sent for review until you send the second form.

For a Squad community, apply from the Discord account that has the
`Squad Licensee Owner` role in the OWI Hosting Discord. The
`Squad Licensee Admin` role is not enough: Guardian needs the owner to apply.

You cannot apply this way if:

- you administer an active Guardian organization (ask its owner, or Guardian
  staff if your community is a different one);
- you own a disabled Guardian organization (ask Guardian staff);
- your BattleMetrics organization is already registered with Guardian (its
  owner applies), or another open application names it;
- a **Join the Guardians** application from you, or for that BattleMetrics
  organization, is under review.

You can have one such application open at a time.

When Guardian staff approve it, Guardian sets up an organization for your
community with you as its owner. It is a Guardian partner that sends its bans
through this API instead of sharing BattleMetrics ban lists with Guardian. You
get the Guardian role. Of the first 25 people you list, those in the Guardian
Discord at that moment become its administrators and get the role too. Anyone
else is skipped: once they are in the Guardian Discord, add them with
`/myguardian add-admin`.

You then get the **Show my key** button as in steps 4 and 5. Shortly after you
show your keys, Guardian DMs you a one-use invite to its shared BattleMetrics
ban list. If the 7 days pass first, the organization stays: apply again as its
owner, with the one form.

If staff decline the application, or withdraw the approval before you show
your keys, Guardian removes any organization it set up for it, with its
administrators, and takes the Guardian role from anyone left without an active
Guardian organization. The organization stays if it was handed to another
owner, has API keys or ban imports, or a **Join the Guardians** application is
tied to it.

If you later apply through **Join the Guardians** for the same community, and
this organization is still yours and active, its approval uses it instead of
creating a second one: it adds your BattleMetrics organization if you gave none
here, or reuses this organization if you give the same ID. Its name and invite
stay as they are. If you gave a different BattleMetrics organization ID here,
ask Guardian staff before you apply.

## Testing with a test key

While you build your integration, ask for a **test key** as well: choose
**Test key** when you apply, together with **Live import key** if you need one
too. If you already have a live key, apply for a test key on its own once your
organization has no other open application.

Test keys start with `sg_test_`. Send requests to the same URL in the same way,
and you get the same checks and the same `202` answer, but **no ban is stored
and nothing reaches BattleMetrics**. (Guardian still records when and from
which address the key was last used.) Send the same test as often as you like.

A test answer has `"test": true`. Each result also shows the `reason` and `note`
after HTML is removed: the text a live import would use.

```json
{
  "data": {
    "duplicates": 0,
    "queued": 1,
    "recorded": 1,
    "results": [
      { "id": "ban-1042", "note": "Seen by two admins.", "reason": "Cheating: aimbot", "status": "queued" },
      { "id": "ban-1043", "note": null, "reason": "Mass teamkilling", "status": "recorded" }
    ],
    "test": true
  }
}
```

- `queued` in a test answer means the reason counts as cheating and the ban
  would be sent. With a live key, the same ban may still be only `recorded`,
  for example when Guardian has or had a shared ban for the player.
- `duplicate` means your organization already sent that `id` with a live key
  (see [Sending again](#sending-again) for bans that can be sent again).
- Errors are the same as with a live key, except that a test key never gets
  `429` `import_backlog_full`.
- A test key can only check imports. It counts toward the same 30 requests a
  minute as live requests from the same IP address.
- When you switch to your live key, check that your code does not depend on
  the `test`, `reason` or `note` fields; a live answer does not have them.
- Ask Guardian staff to revoke the test key when you no longer need it.

## Sending bans

```http
POST /v1/bans/import
Host: api.guardianonlybans.com
Authorization: Bearer <your key>
Content-Type: application/json
```

```json
{
  "bans": [
    {
      "id": "ban-1042",
      "steamId": "76561197960265728",
      "reason": "Cheating: aimbot",
      "note": "Seen by two admins.",
      "evidence": ["https://example.com/clip"],
      "bannedAt": "2026-12-01T10:00:00Z"
    },
    {
      "id": "ban-1043",
      "eosId": "00000000000000000000000000000000",
      "reason": "Mass teamkilling",
      "expiresAt": "2030-01-01T00:00:00Z"
    }
  ]
}
```

The player IDs above are examples only. Put your own players' IDs in their
place.

Send 1 to 50 bans per request. To send more, split them into batches;
[`examples/import-bans.mjs`](examples/import-bans.mjs) does that for you.

| Field       | Required                 | Rules                                                                                                                                                                                                                                                                 |
| ----------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`        | yes                      | Your own ID for the ban, as a string: 1 to 100 characters: English letters (A–Z, a–z), digits, `.`, `_`, `:` or `-`, starting with a letter or digit. Unique within your organization, and only once in each request. Letter case counts: `Ban-1` and `ban-1` differ. |
| `steamId`   | this, `eosId`, or both   | SteamID64 as a string (17 digits, starting `7656119`).                                                                                                                                                                                                                |
| `eosId`     | this, `steamId`, or both | 32 hexadecimal characters, as a string. Letter case does not matter.                                                                                                                                                                                                  |
| `reason`    | yes                      | One line, at most 190 characters. Decides whether the ban is shared (see below).                                                                                                                                                                                      |
| `note`      | no                       | At most 1,000 characters. Line breaks and tabs are fine.                                                                                                                                                                                                              |
| `evidence`  | no                       | Up to 5 `https://` links, each at most 500 characters.                                                                                                                                                                                                                |
| `bannedAt`  | no                       | When you made the ban. Not in the future (up to 5 minutes ahead is allowed for clock differences). Shown in the note only.                                                                                                                                            |
| `expiresAt` | no                       | When your ban ends. Must be in the future. Leave it out for a permanent ban.                                                                                                                                                                                          |
| `game`      | no                       | Only `Squad` (the default) for now.                                                                                                                                                                                                                                   |

- Dates look like `2026-12-01T10:00:00Z`: the date, a capital `T`, the time
  with seconds (fractions of a second are fine), then `Z` or an offset such as
  `+02:00`. Other forms are refused.
- Leave out any field you do not use: `null` is refused, and so are unknown
  fields.
- `reason` may not contain control characters or invisible formatting
  characters (zero-width spaces, soft hyphens, direction marks, emoji
  variation selectors and similar characters).
- `note` may contain line breaks and tabs. It may not contain other control
  characters, text-direction controls, zero-width spaces or non-joiners, word
  joiners, byte-order marks, or Unicode line and paragraph separators. Most
  emoji are fine.
- `reason` and `note` are plain text. Guardian removes HTML from both before
  storing them:
  - Tags and comments are dropped.
  - `<script>`, `<style>` and similar elements are dropped along with their
    content.
  - The text between tags is kept. `<p>` and `<br>` become line breaks in a
    note and spaces in a reason.
  - A link written as `<https://…>` keeps the link.
  - Any other `<` followed by a letter, `/`, `!` or `?` (as in `<FTG>`)
    becomes a full-width `＜`.
  - A reason that is only HTML is refused with `400`. A note that is only HTML
    counts as no note.
  - Markdown is kept as written.

## Which bans are shared

Only the **reason** decides whether a ban is a cheating ban; the note and
evidence never make a ban shared.

- Start the reason of a cheating ban with `Cheating`, as in
  `Cheating: aimbot`.
- Do not mention cheating in the reason of any other ban. A reason such as
  `Toxic, not cheating` may be treated as a cheating ban and shared.

A cheating ban is also not shared if:

- Guardian already has, or once had, a shared ban for the same player, or
- a cheating ban for the same player was already imported and is waiting to
  be sent or has been sent.

## What you get back

`202 Accepted`, with one result per ban in the order you sent them. For the
request above:

```json
{
  "data": {
    "duplicates": 0,
    "queued": 1,
    "recorded": 1,
    "results": [
      { "id": "ban-1042", "status": "queued" },
      { "id": "ban-1043", "status": "recorded" }
    ]
  }
}
```

Sending the same request again with a live key answers `duplicate` for both bans.

- `queued`: a cheating ban for a player Guardian has no shared ban for. It
  should become a shared ban.
- `recorded`: kept by Guardian but not shared, because one of these is true:
  - the reason is not a cheating reason;
  - Guardian already has, or had, a shared ban for the player;
  - a cheating ban for the player was already imported and is waiting to be
    sent or has been sent.

  Guardian does not say which, to protect players' privacy.

- `duplicate`: your organization already sent this `id`. Nothing changes,
  even if the fields differ, so a request that timed out is safe to send
  again.

`202` means accepted, not yet on BattleMetrics.

## Sending again

- If your key is revoked, or your organization is disabled, before a queued
  ban is sent, Guardian cancels it when it reaches it in its queue. After
  that you can send the same `id` again with a working key, and Guardian
  handles it as a new ban. Before that, the answer is `duplicate`, so send
  it again later.
- If BattleMetrics refuses a ban, or Guardian cannot send it, you can also
  send the same `id` again; Guardian then handles it as a new ban.
- If Guardian cannot tell whether BattleMetrics received a ban, it does not
  try again, and the `id` stays used: sending it again answers `duplicate`.
  Ask Guardian staff to check it.
- A ban that expires before Guardian sends it is skipped. Its `id` stays used.
- Guardian does not tell you when any of this happens. If a `queued` ban does
  not appear as a shared ban, send it again. If the answer is `duplicate`,
  ask Guardian staff.

There is no way yet to update, remove or check the status of an imported ban
through the API. Ask Guardian staff.

## Errors

A request with any invalid ban is refused as a whole with `400`, listing up
to 20 problems. In `path`, `bans.0` is the first ban of that request:

```json
{
  "error": "invalid_request",
  "issues": [
    { "message": "needs steamId, eosId or both", "path": "bans.0.steamId" }
  ],
  "requestId": "..."
}
```

| Status | `error`                  | Meaning                                                                                                                                                                                    |
| ------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `400`  | `invalid_request`        | A ban failed validation (`issues` lists the problems), or the body is not valid JSON (no `issues`). JSON sent as `text/plain` also gets `400`. Nothing was recorded.                       |
| `401`  | `unauthorized`           | Missing, malformed, unknown or revoked key, or your organization is disabled.                                                                                                              |
| `403`  | `insufficient_scope`     | The key was not made for importing. Apply for a live import key.                                                                                                                           |
| `413`  | `invalid_request`        | The body is larger than 262,144 bytes (256 KiB). Send fewer bans per request.                                                                                                              |
| `415`  | `invalid_request`        | The `Content-Type` header is missing, or is a type Guardian does not read, such as form data. Send `Content-Type: application/json`.                                                       |
| `429`  | `import_backlog_full`    | This request would put more than 500 of your organization's bans in the queue. The answer gives `pending` (waiting now) and `maximumPending` (500). Nothing was recorded. Try again later. |
| `429`  | `rate_limit_exceeded`    | More than 30 requests in one minute from your IP address. Wait the number of seconds in the `Retry-After` header.                                                                          |
| `500`  | `internal_server_error`  | Something went wrong on Guardian's side. Sending again is safe; if it keeps failing, send the `requestId` to Guardian staff.                                                               |
| `503`  | `ban_import_unavailable` | Importing is switched off on Guardian's side. Try again later.                                                                                                                             |

## Limits and good behaviour

- 1 to 50 bans per request, in a body of at most 262,144 bytes. Fifty bans
  with long notes in non-Latin scripts can go over this; if you get `413`, send
  fewer.
- 30 requests a minute from one IP address. Refused requests count too.
- At most 500 of your organization's bans waiting to be sent at once.
- Use a timeout. Retry `429` and `5xx` only after waiting, with exponential
  backoff and jitter. After `429 rate_limit_exceeded`, wait at least the
  `Retry-After` seconds. After `429 import_backlog_full`, wait minutes, not
  seconds.
- Retrying is safe: sending the same `id` again never puts a second ban on
  BattleMetrics.
