# iPhone Safari / Home Screen checklist (not yet run)
1. Use only a separate private staging site, never the live production URL. Use fictional data and leave Safari website data alone. Stage V87 first, create a fake refund and grocery budget, and note them using the same Safari context throughout. Do not enter bank credentials or other real records.
2. Have the developer update that same private staging URL to V88. Settings → App version should display “V88 Private QA Preview 4” after reopening. Reopening once online, rather than clearing Safari data, should let the browser finish updating. Stop if the wrong host or build is displayed.
3. Verify the fake refund and budget still appear. Test opening the staging page once offline after it has loaded online, then reconnect.
4. In Assistant chat, try Italiano and a $500 savings goal with $100 saved and $50 per month (8 months). Try read-aloud with a matching installed device voice and Stop midway. If a compatible voice is unavailable, confirm the text remains readable. Do not test live calls; they are off.
5. With VoiceOver and larger text enabled, check focus on the logo, notification bell, controls and text answers. Turn on Reduce Motion and reopen Assistant: the greeting wave should be skipped. Return to your normal device settings afterward.
Report failed steps and the test build label, without screenshots containing personal or financial data.

Preview 4 screen checks: open Buddy on the original light chat card while system/app theme is dark. The warning should stay readable and Chat tools should start collapsed. Send several messages; the composer should stay at the bottom. Scroll to older messages; an arriving reply should not jump your position. Open the on-screen keyboard while composing and verify it doesn't cover the field. Confirm the original mascot is visible before sending and remains compact afterward.
For the intro, reopen the private build and watch the flight, shield and brief wave. Then reopen and tap to skip; check that motion and intro audio stop. Turn on Reduce Motion and reopen once: it should use the short static version.
Scroll within the chat transcript to an earlier message. Confirm Jump to latest appears. Tap it and check that the newest reply is visible and the button disappears. VoiceOver should be able to find the control and return to the transcript.

## Assistant with the keyboard open (Preview 5)
- On a separate authorized test host, open Assistant in Safari on an iPhone. Open the keyboard without first sending a message. Verify the composer and Ask button sit above it and the app tabs tuck away while the header stays present.
- Send a fictional message, scroll up within the transcript, then type again. Verify the input remains usable and older replies do not jump just because the keyboard opens.
- Dismiss the keyboard and confirm the app tabs return. Repeat from a Home Screen test installation, with VoiceOver and while zoomed. If anything is cut off, note device, OS and the step that caused it; do not clear Safari data.

## Receipt to a recorded refund (Preview 6)
- In a private staging guest workspace, paste a fictional receipt and review the merchant. Start a missing-refund case. Enter a fictional past promise date and the actual promised refund (not the receipt total).
- Start again from the same store and amount. Verify pressing the primary Save or keyboard Enter again creates no duplicate. Choose Open matching case; use Save as a different refund only to test a separate fictional claim.
- Record a fictional partial payment only after checking the posted confirmation box. Verify it increases received and decreases outstanding, then repeat with the remainder and reload. No real financial records required.

## Editable follow-up draft
Use a fictional case. Edit its follow-up, open then cancel Record payment, and check the draft is unchanged. Record a partial payment; the screen should keep the edit and remind you to check the new balance. Cancel regeneration to keep the edit, then confirm regeneration and verify the latest balance. Reload and check that the old edit is not restored.

## Sample bank and card linking
Money → Bank and card connections → Try with sample accounts. Test no selection, no consent, choosing checking only, and disconnect. Ensure only fictional checking activity appears and disconnect clears it. Close and return to Money; the demo should not carry over. Do not enter any real banking details.

## Apple-billed subscriptions
In Money, open Add an iPhone subscription. Check the iPhone Settings instructions and Apple link. In the QA copy use fictional details only. Confirm opening the watchlist saves nothing, leaving it for the guide and returning preserves unsaved fields, and explicitly saving shows a single item with the entered renewal date and cost. Verify Apple opens separately and no credentials are requested inside Pocket Resolve.

## Generic Apple billing
Use a fictional Money Monitor CSV with three monthly Apple.com/bill debits and a separate fictional subscription. Verify there is one Apple review card, that it offers no named renewal, and that the independent subscription still shows its estimate. Withdraw consent and make sure scan results vanish. No real statements needed.

## Buddy Studio and voice differences
Open Assistant → Chat tools → Customize. Portrait and caption should span the dialog above two rows of controls. In Voice, look for the local preview first; novelty voices shown earlier (Bubbles, Bad News, etc.) should be gone. Verify aloud with device voices, including a device without a compatible voice. Future voice preferences must not play audio or trigger a mic.

## Conversation-first Buddy layout
On the Assistant tab, check that the composer is visible without a scroll on a typical portrait iPhone viewport. Send a fictional message, scroll back, and use Jump to latest. Chat tools still includes Customize and optional local history; Get help now is outside it. Check light/dark, larger text and physical keyboard opening; test the unchanged live-voice availability message.

## Money Check through a chosen date
Use fictional data. Open Money Check and switch from the 7-day range to “Through a date I choose.” Pick a date with a known fictional renewal or planned bill and confirm that date is included, later entries are excluded, and expected income isn’t presented as money already received. Check overdue as a separate list and then switch back to the preset.

## Automatic Buddy movement and voice (Preview 14)
- Open **Assistant → Chat tools → Customize**. Buddy should wave on his own. Wave and Pose buttons are gone. The full mascot and readable caption should be visible.
- Choose **Voice → Preview voice**. Buddy should move his mouth only while the sample plays. Stop it and pick another available device voice. Check the sound on iPhone. No audio should play until you ask it to.
- Repeat after turning on Reduce Motion. The voice sample should still work, without animation. Voice quality depends on the voices iPhone makes available. Do not test live voice; it is not connected.

## Buddy voice choices (Preview 17)
- Use a separate private test host and confirm Settings → App version says “V88 Private QA Preview 17.” Open Assistant → Chat tools → Customize → Voice.
- On a fresh test workspace, the first sample should be the high-pitched, conversational Buddy. Choose an optional voice; it must stay silent until tapping Play. Close Studio or switch steps while playing: sound should stop. Reopen and confirm the choice is remembered. Re-select Buddy at any time.
- After one online load, repeat while offline. Check VoiceOver can find the chooser and Play control. These English recordings do not alter device read-aloud or enable a live call. Do not clear website data.

## Buddy appearance (Preview 18)
On a separate private test host, open Assistant → Chat tools → Customize → Look. Change glass color, clothing, hair and accessory independently; verify each updates Buddy immediately. Choose and clear gender without changing the look. Confirm the chat mascot matches and the original comes back with Aurora, Original look, Smooth glass, and None. Check that the homepage and intro still use the original art. Leave live Safari website data alone.

## Distress replies (Preview 19)
In a private test workspace, test “I’m freaking out.” Expect a short acknowledgment and a Get help now button, not a financial menu. Check that opening help does not dial or text. Test only with fictional phrases and do not tap emergency numbers for testing. The small phrase set is not crisis monitoring or therapy and requires broader safety/language review before public launch.

## Voice languages, accents, and no-card demo (Preview 22)
- From language selection, choose a display language, then select a country. Verify currency comes from the country rather than the language. The setup currency preview does not convert or rewrite existing financial records.
- Use Voice settings to play a clip matching the selected language. Try both English (US/UK) and Spanish (Spain/Latin America) accents. German and Arabic offer matching installed device voices when available, without falling back to English. Confirm that changing language stops the old clip. Try iPhone VoiceOver and offline sample playback; do not test live voice.
- Before legal setup or from Home, tap Try the free demo. Confirm it requires no card or account, shows only fictional records, and closes without saving anything or changing eligibility. Review the sample draft and confirm it cannot send or charge. App Store release and billing are not included.

## Money left after bills (Preview 23)
In Money Check on an isolated private host, choose a cutoff and try fictional cash $100.25, two unpaid bills totaling $41, and $9.99 of additional costs. The estimate should show $49.26 remaining even if a future paycheck or refund appears elsewhere in the review. Try $35 cash to see the $15.99 shortfall. Change the cutoff and check the old estimate clears. Navigate away and return: both inputs should be empty.

## Refund feedback (Preview 24)
Create a fictional refund. Record a partial payment after checking that it posted, then record the remaining amount. Confirm the first update states what is still expected and only the final update has the full-recorded acknowledgment. Enable Reduce Motion and verify the text still appears without movement. Close/reopen the case or reload: the acknowledgment should not replay. Check VoiceOver, and do not enter real transaction details or clear Safari data.
