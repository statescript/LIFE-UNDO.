# Pocket Resolve V88 Private QA Preview
**Not for the live site.** This is a browser/web app test candidate, not a native iPhone install. Test only on a separate private staging origin with fictional data. Do not overwrite the Pocket Resolve live GitHub Pages site or use real financial records. No publishing, billing or provider activation occurred.

`app/` is the complete browser test build. The version screen should read **V88 Private QA Preview**. This candidate assembles Dot's independently tested work from the exact saved V87 ZIP (SHA-256 3de888b232f390a16680c2b257fac2df8424213081c54ff41b557d82ec74df00), not the main chat's unpublished branch. Reconcile lead changes before any release. Keep that V87 ZIP as rollback.

What to try: Italian and currency selection, the nine-language compact bell, larger-text/keyboard controls, Buddy's guided budget/savings/purchase flows, the greeting wave and facial reactions, and the in-chat device read-aloud. Real two-way calls and open-ended chat are not connected.

The two-host-scopes Chromium migration test preserved synthetic V87 recovery, budget, language, region and agreement data byte for byte across a same-path upgrade and an offline reload. A neighboring V87 service worker and its cached page stayed intact. The V88 preview uses a path-specific cache and leaves older caches available; version checks do not install automatically. Twelve inherited Node suites and the cumulative Chromium test passed. This does not prove all-device storage compatibility or real iPhone audio.

`QA/` contains focused browser scripts. For the migration test, use two extracted folders, baseline V87 and `app/`, as arguments to `test-v87-to-v88-upgrade.cjs`; the test serves both revisions locally at the same URL. Use Playwright and set CHROMIUM_PATH. For phone tests, follow `iPhone-QA.md` only after a separate private staging link is authorized and available.
