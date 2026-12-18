# Optional bank and credit card linking
This build runs a fictional preview only. No provider, bank, or real financial data is connected. A guest remains able to use the existing budget, bill and refund tools without opting in.

## Next: provider sandbox, then controlled live pilot
1. Use an explicitly approved provider account in its free test sandbox with fictional institutions (one checking account and one credit card). Confirm products, US coverage, access terms and pricing before any use of live data or production enrollment. Plaid is a candidate, not a commitment.
2. Provide an optional, clear list of data requested (approved account names/type and posted transaction details initially), purpose, and deletion/disconnect behavior. Require an authenticated Pocket Resolve session for real data. Use hosted provider authorization rather than Pocket Resolve collecting bank credentials. Provide an exit that makes no changes.
3. The server binds each short-lived link attempt to the signed-in owner and their approved scope, creates a link token, exchanges the single-use result on the server, and stores only encrypted provider access tokens server-side. Never put bank credentials, access tokens, or provider secrets in static files, browser storage, analytics or logs. Derive ownership from verified server identity, not request parameters. Keep views and storage tenant-isolated; never share bank transactions with Buddy by default.
4. Only import approved read scopes, no payment or transfer products. Test selected-account filtering, freshness and quality, duplicate imports, removed/reversed transactions, relinking, interrupted consent, provider errors and one user’s complete isolation from another. Fail closed on missing keys or ownership.
5. Implement revoke/disconnect from the provider, stop refresh jobs, remove imported data according to a disclosed policy, and verify deletion and account-loss controls. Do not mark live until these pass staging, physical phone QA, review of data handling/terms and a separately authorized real-data pilot.

Primary references: https://plaid.com/docs/link/ and https://plaid.com/docs/sandbox/
