# PocketResolve — web and phone continuity
V74 private developer preview · zero new paid services

## Product behavior
- One product and one account, with a storage-friendly phone installation and a
  full browser edition. The user may also choose the full phone installation.
- Both builds today contain the same local tools and legal controls. The Lite
  package excludes only unused legacy video/poster and reduces an oversized
  logo; the current intro, sound, app screens and legal documents are retained.
- Future storage-heavy AI character assets, voice/video media, reports and
  optional modules can be web-only or downloaded on demand. Do not disable
  budgeting or access to records merely because an optional download will
  not fit. Keep local record summaries small.
- If a feature cannot load because storage is insufficient, present the size
  requirement and an "Open on web" action to the approved full web application.
  Launch an authenticated feature route in the browser. Do not put financial
  data, session tokens, legal records, personal identifiers or passwords in URLs.
- The web app uses the same account and source of truth. Once a web edit is
  confirmed saved, the app fetches the updated record when opened, resumed or
  brought online. Do not turn a pending upload into a false "Saved" confirmation.
- Offline: retain the smallest necessary data locally, mark pending updates,
  retry idempotently, and preserve user work. Avoid caching raw receipts,
  complete statements, unused voice/video or sensitive chat by default.
- A regional or legal block must also apply to the web app. The web is not a
  workaround for unsupported regions, licensing, policy or consent.

## Current working private preview
- Settings > Storage & web access: estimate total origin storage; measure only
  the named static shell cache; remove cached unused legacy video/poster without
  reading, modifying or deleting local financial records, legal receipts, PIN
  settings, core legal documents, app icons or current jingle.
- Both builds are deployable static web app shells, not native iOS binaries.
- Existing encrypted backup/restore supports one recovery, watchlist, bill or
  budget dataset at a time. A tester can transfer a backup between approved
  test installations after reviewing data replacement. Keep the passphrase
  separate. It is a manual transfer, not automatic sync. Use fictional data.
- V73 deliberately locks normal cloud access pending reviewed regional backend
  enforcement. V74 preserves that lock. No live web address, actual hosting,
  sync endpoint, legal approval or cloud changes are provided.

## Secure backend implementation gate
Use existing account service after authorized backend access and schema review.
Do not grant cross-region financial features based on self-declared locale or
Apple storefront. Require verified account eligibility and server-approved
current jurisdiction policy, consent versions and feature entitlement on
every normal data operation, while preserving separate data rights.
All components must deny missing, revoked or expired permissions.

Suggested transport contract (not deployed):
- GET authenticated workspace snapshot: returns allowed dataset, revision,
  server update date, valid entries and tombstones. Never use another user's ID
  as authority; derive account ID from verified session.
- PUT authenticated changes: include known base revision and unique mutation ID;
  validate schema and size server-side; compare revision atomically, retain
  idempotency, and return committed revision. Server assigns record IDs/time.
- Conflict response: return latest safe revision and allow explicit merge or
  resolution. Do not overwrite newer web/phone edits silently.
- Sync supported datasets individually (recovery, watchlist, bill planner,
  monthly budget; later approved AI preferences and user-approved history).
  Arbitrary localStorage keys, PIN material, credentials, ephemeral assistant
  conversations, and raw receipt images must never be synced wholesale.
- Use transport encryption, protected storage, per-account authorization,
  restricted roles, privacy notices, retention, audit, least privilege, deletion
  and export; account deletion and consent revocation must remove/restrict
  server and local copies according to reviewed obligations. Deleted records
  must not reappear after stale offline clients reconnect.
- Stage and test on fictional data in an authorized project. Obtain professional
  review and verify provider/data handling, consent, subscription rules,
  local laws, Apple requirements and real devices before relaxing any locks.

## Release validation before connecting web and phone
1. Same authenticated account can edit on phone and read from full web.
2. Web edit committed, phone sees new revision after foreground or refresh;
   offline phone receives it on reconnection.
3. Two accounts cannot see or modify each other's content.
4. Simultaneous edits, retries and interrupted network preserve records.
5. Deletion on either client propagates; old offline clients cannot resurrect
   deleted records.
6. Region change/consent revocation prevents ordinary sync and restricted
   features on both clients; permitted data-rights pathways remain available.
7. Storage cleanup never clears records, active app shell, region declarations,
   PIN settings or agreement data. Asset absence must not be mistaken for data
   deletion.
8. If installation and browser storage are isolated by iOS, shared server data
   still synchronizes through the account rather than relying on localStorage.
9. Test authentication, account deletion, secure storage, in-app permission
   prompts, actual iPhone devices and App Store release.
10. No new paid services without owner's permission; provide expected costs at
    production stage. No secrets, private keys, real finances or customer data
    in release ZIPs.

Deployment: host the full web shell and Lite app shell on verified HTTPS
origins (separate origins recommended), with approved account service and
server policies in common. Use an owner-controlled web URL and secure deep
links after testing; existing app data is never guaranteed to migrate between
browser origins without authenticated sync or deliberate encrypted transfer.
