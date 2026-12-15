LifeUndo V10 development beta. See LAUNCH-CHECKLIST.txt. No billing enabled. Existing guest records use the original storage key. Cloud setup and device testing required.

V10.1: project URL and publishable key preconfigured. Live authentication and security not tested. Configure Auth Site URL to deployed app URL before signup. Do not rerun backend.sql if already installed.

V11: receipt suggestions, optional contrast enhancement, currency/date review. Crop screenshots manually in Photos. Recovery amounts remain USD and must be entered manually. Existing database unchanged.

V15: Four independent mobile screens (Home, Receipt, Tracker, Settings), persistent bottom navigation, active tab indicator and dedicated add/edit flow. Receipt suggestions have a Review and add opportunity button. Existing local storage, Supabase configuration, database schema, OCR and backup flow are unchanged.
Deploy by replacing the existing hosted files at the SAME URL (including sw.js); do not recreate your Supabase database. Open with internet access to install the updated service worker. Close and reopen the installed app if it still shows V14.
