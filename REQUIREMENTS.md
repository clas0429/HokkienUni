# Taiwanese Hokkien Story Game — Product Requirements

**Source:** English translation of `docs/閩南語故事遊戲_Use_Case_規格書_v1.1.md` (Use Case Specification v1.1, requirements draft). This file is the English product requirements document for implementation. The Chinese source remains unchanged and is authoritative if a translation ambiguity is found.

**Product type:** Desktop-first web story game  
**Status:** Draft based on current requirements discussions; unresolved decisions are listed in Section 9.

## 1. Product Overview

A Taiwanese Hokkien learning story game about everyday interactions among Taiwanese university students. The tone is light, humorous, and relatable. Players encounter Hokkien through listening, reading, and practicing lines aloud.

The MVP supports guest play; Google and Apple sign-in; saving and syncing story progress; story playback; explanations of idioms, proverbs, and culturally referenced expressions; line favorites; anonymous content issue reports; and account management. Desktop browsers are the primary target, with mouse as the main input and common keyboard controls supported.

## 2. Scope and Boundaries

### 2.1 MVP Scope

- Guest play and Google/Apple sign-in.
- Save player progress, settings, and favorite lines.
- Sync signed-in players' data across devices.
- Play already-loaded stories offline and sync after reconnecting.
- Browse, unlock, play, and replay stories.
- Hokkien speech, Hokkien lines, and Mandarin subtitles.
- Replay speech, control playback speed, skip, and favorite lines.
- “Learn more” explanations for idioms, proverbs, and expressions with cultural references.
- Anonymous reports of wording, translation, or pronunciation issues.
- Sign out, switch accounts, and request account deletion.
- First-play instructions that can be skipped and revisited from Settings.
- In-game notice when a new story is available.

### 2.2 Out of MVP Scope

- Mobile optimization.
- Recording and pronunciation scoring.
- Linking Google and Apple sign-in methods to the same game account.
- A full content management back office. Engineers assist with publishing MVP content.

### 2.3 System Boundary

The game system provides the player interface, story playback, game-data storage, story unlocking, synchronization, and report submission. Google and Apple provide external identity verification. The content team prepares stories, dialogue, translations, and audio. Engineers assist with MVP content publishing.

## 3. Actors and Stakeholders

| Actor | Description |
|---|---|
| Guest player | Plays without signing in; data is stored in the current browser. |
| Signed-in player | Signs in with Google or Apple; data is stored with the account and can sync across devices. |
| Content team | Prepares stories, lines, Mandarin translations, audio, and word explanations. Does not directly operate a full back office in the MVP. |
| External sign-in provider | Google or Apple; verifies player identity and returns the result. |
| Game system | Provides game functions, stores data, syncs progress, and handles player actions. |

## 4. Use Case Overview

| ID | Use Case | Primary actor(s) |
|---|---|---|
| UC-01 | Start Game | Guest player, signed-in player |
| UC-02 | Sign In | Guest player, signed-in player, external sign-in provider |
| UC-03 | Save Guest Data to an Account | Guest player, signed-in player, game system |
| UC-04 | Continue Playing | Guest player, signed-in player |
| UC-05 | Autosave and Cross-Device Sync | Signed-in player |
| UC-06 | Play Offline and Resume Sync | Guest player, signed-in player |
| UC-07 | Browse and Unlock Stories | Guest player, signed-in player |
| UC-08 | Play a Story and Practice Lines | Guest player, signed-in player |
| UC-09 | Favorite and Review Lines | Guest player, signed-in player |
| UC-10 | Replay a Completed Story | Guest player, signed-in player |
| UC-11 | Report a Line Issue Anonymously | Guest player, signed-in player |
| UC-12 | Sign Out or Switch Accounts | Signed-in player |
| UC-13 | Delete an Account | Signed-in player |
| UC-14 | Prepare and Publish Story Content | Content team, engineer |
| UC-15 | Verify Player Identity | External sign-in provider, game system |
| UC-16 | View a Word Explanation | Guest player, signed-in player |

## 5. Shared Rules and Data

### 5.1 Shared Rules

- Guest data is stored in the current browser. Whether it can be recovered after clearing browser data or using another browser is undecided.
- A signed-in player's progress, settings, and favorites are stored with the account.
- Story main plots do not branch based on choices. Choices may change a character's response or a small amount of dialogue.
- Replaying a story must not overwrite main-story progress or affect unlocked episodes.
- Story screens show Hokkien lines with Mandarin subtitles. Romanization is not shown in the MVP.
- Players practice aloud on their own. The MVP does not record or score speech.
- After speech finishes, remain on the current line and wait for player input.
- A line containing an idiom, proverb, or cultural reference may have a word explanation. Only lines with an explanation show “Learn more”. The explanation is collapsed by default and must not block story progression for players who do not want it.
- Support mouse input and these keys: Enter/Space advances; arrow keys change the selected choice; R previews the currently selected choice; Esc opens the pause menu.
- Hokkien choices have a preview button. Audio plays only on activation; hovering does not autoplay. Previewing is not choosing. Mandarin choices have no preview. Mandarin lines and choices have no voiceover.
- Playback speed options are 0.5×, 0.75×, and 1×. Every screen where voice audio can play (dialogue, choices, favorites) shows speed controls.
- Changing speed during playback continues from the current position at the new speed; it does not restart. The new speed becomes the default for later playback and is saved in player settings.

### 5.2 Main Data

| Data | Description |
|---|---|
| Player profile | Sign-in identity and account status. |
| Game progress | Story, episode, current position, completion, and unlock status. |
| Settings | Player-adjustable game settings; exact fields are undecided. |
| Favorite lines | Line ID, time favorited, and associated story. |
| Story content | Story synopsis, episodes, lines, choices, Mandarin translations, and audio. |
| Word explanation | Term, associated line, type (idiom/proverb/cultural reference), literal meaning, actual meaning, context and tone, example sentence, and optional source for a cultural reference. |
| Issue report | Line ID, issue type, and optional player comments. |
| Sync state | Local and cloud data versions, sync status, and information needed for conflict resolution. |

## 6. Detailed Use Cases

### UC-01: Start Game

**Primary actors:** Guest player, signed-in player  
**Goal:** Enter the game and start or continue playing.  
**Trigger:** Player opens the game home page.  
**Precondition:** The web game loads.  
**Postcondition:** Player reaches the home page, story list, or most recently played position.

**Basic flow**
1. System shows “Play as Guest” and “Sign In” options.
2. Player chooses “Play as Guest”.
3. System loads guest data from the current browser; if none exists, it creates new guest game data.
4. System takes the player to the story list or game entry point.

**Alternative and exception flows**
- A1: Player chooses Sign In. Run UC-02.
- E1: Game data fails to load. Show an error and offer retry or return to the home page.
- E2: No guest data exists. Create new data without blocking play.

### UC-02: Sign In

**Primary actors:** Guest player, signed-in player. **Supporting actor:** Google or Apple.  
**Goal:** Verify the player's identity and load account data.  
**Trigger:** Player chooses Sign In from the home page or during play.  
**Precondition:** Player can connect to the external sign-in provider.  
**Postcondition:** On success, player is signed in and account game data is loaded; on cancellation or failure, return to the previous screen.

**Basic flow**
1. System shows Google and Apple sign-in options.
2. Player chooses a provider.
3. System redirects to that provider.
4. Provider verifies the player's identity.
5. Provider returns the verification result to the game system.
6. System confirms success and loads account data.
7. If guest data exists in this browser, run UC-03.

**Alternative and exception flows**
- A1: Player cancels. Return to the screen before sign-in and retain guest data.
- E1: Verification fails. Show a failure message and offer retry.
- E2: Provider is unavailable. Tell the player sign-in is unavailable and allow return to guest play.
- E3: Sign-in succeeds but account data fails to load. Keep the signed-in state and offer retrying the load; error handling details are undecided.

### UC-03: Save Guest Data to an Account

**Primary actors:** Guest player, signed-in player.  
**Goal:** Preserve guest progress, settings, and favorites after sign-in.  
**Trigger:** Sign-in succeeds and guest data exists in the current browser.  
**Precondition:** UC-02 succeeded.  
**Postcondition:** System uses either account data or guest data as selected by the player; data is handled as a whole and is not partially merged.

**Basic flow**
1. System checks whether the account already has game data.
2. If it does not, system saves guest progress, settings, and favorites to the account.
3. System confirms the save succeeded.
4. Player continues while signed in.

**Alternative flow — account already has data**
1. System asks whether to use account data or guest data.
2. Player chooses one source.
3. System loads the selected complete data set.
4. If guest data is chosen, it replaces the account's currently used game data. Whether this replacement can be recovered is undecided.

**Exceptions**
- E1: Save or load fails. Preserve usable data, offer retry, and avoid overwriting data without confirmation.
- E2: Player has not selected a source. Remain on the selection screen and do not begin writing the selected data.

### UC-04: Continue Playing

**Primary actors:** Guest player, signed-in player.  
**Goal:** Continue from the most recently saved story position.  
**Trigger:** Player chooses “Continue Playing”.  
**Precondition:** Readable game progress exists.  
**Postcondition:** System opens the saved story and line position.

**Basic flow:** Player chooses Continue; system reads available progress; opens the most recently saved story and line; subsequent play follows UC-08.

**Alternative and exception flows**
- A1: No prior progress. Guide the player to browse stories (UC-07).
- A2: A signed-in player has newer cloud progress. Load the latest cloud data.
- E1: Progress cannot be read. Offer retry or return to the story list.

### UC-05: Autosave and Cross-Device Sync

**Primary actor:** Signed-in player.  
**Goal:** Automatically save progress and allow continuation on another device.  
**Trigger:** A signed-in player completes dialogue, makes a choice, or performs another data-changing action.  
**Precondition:** Player is signed in and game data can be written.  
**Postcondition:** Latest progress is saved to the account and can be read on another device.

**Basic flow:** Player completes dialogue or a choice; system records story, episode, line position, and related progress; system autosaves; player signs in on another device; system loads latest account data; player continues from the latest saved position.

**Alternative and exception flows**
- A1: Current screen is behind cloud data. Detect this, ask the player to reload, and load the latest progress after confirmation.
- E1: Autosave fails. Mark unsynced status, retain local changes, and retry after connectivity returns. Failure messaging and retry policy are undecided.
- E2: An older screen attempts to overwrite newer cloud progress. Reject the overwrite and require reload or conflict handling.

### UC-06: Play Offline and Resume Sync

**Primary actors:** Guest player, signed-in player.  
**Goal:** Continue playing loaded content during an outage and sync after reconnecting.  
**Trigger:** Network disconnects during play or reconnects.  
**Precondition:** Story content has been loaded on the current device.  
**Postcondition:** Offline progress is saved on the device; signed-in players sync on reconnect or enter conflict resolution.

**Basic flow:** Detect loss of network; allow play of loaded story; restrict loading new stories; save progress locally; show “Progress is saved on this device and will sync when reconnected”; sync in the background after reconnecting without interrupting play.

**Alternative and exception flows**
- A1: Sync succeeds. Update sync status and continue play.
- A2: Local and cloud data conflict. Show device, play time, and story position for both data sets; player chooses the complete local or cloud data set; system updates accordingly.
- E1: Sync fails. Preserve local data and retry later; allow continued play of loaded content.
- E2: Player tries to open an unloaded story offline. Explain that a connection is needed to load it.

### UC-07: Browse and Unlock Stories

**Primary actors:** Guest player, signed-in player.  
**Goal:** View stories and enter playable content.  
**Trigger:** Player opens the story list.  
**Precondition:** Story-list data can be loaded.  
**Postcondition:** Player starts a playable story or learns the unlock condition.

**Basic flow:** Show story list and synopses; mark playable, completed, or locked; player selects a playable story; load it and begin play.

**Rules:** Standalone stories are playable when released. In a continuous story, completing the previous episode unlocks the next. A locked story shows only its theme synopsis and unlock condition, without revealing plot or new characters. New stories are announced with an in-game home-page marker, not email.

**Alternative and exception flows**
- A1: A locked story is selected. Show the unlock condition and do not start it.
- A2: A completed story is selected. Offer replay (UC-10).
- E1: Story content fails to load. Offer retry or return to the list.

### UC-08: Play a Story and Practice Lines

**Primary actors:** Guest player, signed-in player.  
**Goal:** Encounter Hokkien through story audio, text, and choices.  
**Trigger:** Player starts a story from the list or resumes from saved progress.  
**Precondition:** Story is unlocked and loaded.  
**Postcondition:** Progress is updated under save rules; when an episode ends it is marked complete and unlock conditions are updated.

**Basic flow**
1. Show the current character and Hokkien line.
2. Show the Mandarin subtitle and play Hokkien speech at the same time.
3. Player listens and practices aloud independently.
4. Player may replay or change speed; a speed change during playback continues from the current position.
5. When speech ends, remain on the current line.
6. After player input, show the next dialogue or choices.
7. For a choice, show each choice's line and Mandarin meaning, with a preview button beside Hokkien choices. After selection, play the selected line, then show the corresponding character response.
8. Save progress.
9. At story end, mark the episode complete and update unlocks.
10. Show an episode-completion screen listing Hokkien lines heard in this playthrough, their Mandarin meanings, and favorite buttons. Show “Learn more” for lines with explanations.

**Alternative flows**
- A1: Player skips speech. Stop or skip current audio while keeping the current line visible.
- A2: Player quickly skips dialogue already seen. Advance to later dialogue.
- A3: Player presses Esc. Open pause menu.
- A4: On first story entry, show brief instructions that can be skipped and later revisited from Settings.
- A5: Keyboard: Enter/Space advances dialogue; arrows change choice; R previews selected choice; Esc opens pause menu.
- A6: Player chooses “Learn more” for a line with an explanation. Run UC-16.
- A7: Player previews a choice before choosing: activate the Hokkien choice preview button or press R while it is selected; play at current speed and indicate which choice is playing; show speed controls and continue from current position when speed changes; stop another choice's audio before starting this one so only one plays at a time; remain on choice screen after playback without selecting; allow repeat previews; stop preview if player chooses while it is playing.

**Exceptions**
- E1: Audio cannot play. Keep text visible and offer retry or continuing to read. Error-message design is undecided.
- E2: Network drops during a story. Run UC-06.
- E3: Player leaves the story screen. Save progress completed according to autosave results.

### UC-09: Favorite and Review Lines

**Primary actors:** Guest player, signed-in player.  
**Goal:** Save interesting lines and review them later.  
**Trigger:** Player favorites a line in a story or opens favorites from the menu.  
**Precondition:** Line and its identifier are available.  
**Postcondition:** Line is added to or removed from favorites; signed-in favorites sync to the account.

**Favorite flow:** Player chooses Favorite beside a line; system adds it; signed-in data is saved to the account, guest data to the current browser; system shows favorited state.

**Review flow:** Player opens favorites; system sorts newest favorite first; Hokkien is shown by default; player opens an item to see Mandarin; player can play audio and adjust speed.

**Alternative and exception flows**
- A1: Player unfavorites a line. Remove it and update display.
- A2: Guest signs in. Handle favorites through UC-03.
- A3: A favorite has a word explanation and player chooses “Learn more”. Run UC-16.
- E1: Saving a favorite fails. Notify the player and retain the local change for retry; details are undecided.

### UC-10: Replay a Completed Story

**Primary actors:** Guest player, signed-in player.  
**Goal:** Replay a story and view different character responses.  
**Trigger:** Player chooses replay for a completed story.  
**Precondition:** Story is complete.  
**Postcondition:** Replay is complete; original main-story progress and unlocked episodes remain unchanged.

**Basic flow:** Player selects replay; story starts from the beginning; player chooses different options; system shows different character responses or small dialogue variations; player completes replay; system preserves original main progress and unlock state.

**Rule:** Choices affect only character responses or a small amount of dialogue and do not branch the main plot. Replay progress is separate from main-story progress.

**Exception:** E1: Story cannot currently load. Offer retry or return to story list.

### UC-11: Report a Line Issue Anonymously

**Primary actors:** Guest player, signed-in player.  
**Goal:** Report an issue with wording, translation, or pronunciation.  
**Trigger:** Player chooses Report Issue on a specific line.  
**Precondition:** System can obtain the current line ID.  
**Postcondition:** Report is submitted, or its content is retained for retry.

**Basic flow:** Player opens report; system offers issue types wording, translation, pronunciation, and—when opened from a word explanation—explanation; player chooses a type and may add comments; system attaches line ID; player submits anonymously without sign-in or contact details; system submits and confirms.

**Exceptions**
- E1: Submission fails. Retain entered content and offer retry.
- E2: Player cancels. Close form without submission.
- E3: Comments are blank. Submission is still allowed.

### UC-12: Sign Out or Switch Accounts

**Primary actor:** Signed-in player.  
**Goal:** End the current account session and return home or sign in to another account.  
**Trigger:** Player chooses Sign Out from Settings or account menu.  
**Precondition:** Player is signed in.  
**Postcondition:** Player is signed out and returned home; synced account data remains.

**Basic flow:** Player chooses Sign Out; system checks for unsynced progress; if none, sign out and return home; player may play as guest or sign in to another account.

**Alternative flow:** If progress is unsynced, offer “Wait for sync” or “Sign out and discard unsynced progress”. Waiting syncs then signs out. Discarding drops only unsynced local progress, then signs out; data already synced to the account remains.

**Exception:** E1: Waiting for sync fails. Keep the player signed in and retain unsynced data; offer retry or allow the player to discard it.

### UC-13: Delete an Account

**Primary actor:** Signed-in player.  
**Goal:** Request deletion of the game account and related data.  
**Trigger:** Player chooses Delete Account in Settings.  
**Precondition:** Player is signed in and completes required identity confirmation.  
**Postcondition:** A 30-day waiting period begins; after it expires, the account and related game data are permanently deleted unless the request was canceled.

**Basic flow:** Player chooses deletion; system explains that progress, settings, and favorites will be deleted; player confirms; system marks account pending deletion and starts 30-day period; system provides request status and cancellation method; after the period, permanently delete account and related game data if not canceled.

**Alternative flows**
- A1: Player signs in again during the waiting period. Ask “Cancel deletion” or “Continue deletion”.
- A2: Player cancels. Restore account and game-data use.
- A3: Player continues deletion. Account data is temporarily unavailable; player can still cancel by signing in within 30 days.

**Exceptions**
- E1: Player has not confirmed. Do not submit deletion request.
- E2: Deletion processing fails. Retain request state and explain next steps; notification method is undecided.

### UC-14: Prepare and Publish Story Content

**Primary actor:** Content team. **Supporting actor:** Engineer.  
**Goal:** Make a new story or revision available to players.  
**Trigger:** Content team prepares a story or update.  
**Precondition:** Story, dialogue, Mandarin translations, and audio are ready.  
**Postcondition:** After engineer-assisted publishing, players can see the story or update.

**Basic flow:** Content team prepares story, dialogue, translation, audio, and explanations for idioms, proverbs, or culturally referenced terms; engineer helps format the content for the game; engineer assists with publishing; system updates story list and unlock state; for a new story, system shows an in-game marker on the home page.

**Undecided:** Content review process, publishing permissions, content format, and revision/republishing after reports. A full content-management back office is outside MVP.

### UC-15: Verify Player Identity

**Primary actor:** Google or Apple sign-in service. **Supporting actor:** Game system.  
**Goal:** Verify a signed-in player and return the result.  
**Trigger:** Game system redirects player to external provider.  
**Precondition:** Player selected Google or Apple sign-in.  
**Postcondition:** Verification result is returned; player signs in or receives failure/cancellation result.

**Basic flow:** Provider receives sign-in request; verifies identity; returns success to game system; game system creates or loads corresponding game account.

**Alternative and exception flows**
- A1: Player cancels verification. Provider returns cancellation; game system returns to the previous screen.
- E1: Verification fails. Provider returns failure; game system offers retry.
- E2: Provider cannot be reached. Game system explains sign-in is temporarily unavailable and allows guest play.

### UC-16: View a Word Explanation

**Primary actors:** Guest player, signed-in player.  
**Goal:** Understand the meaning and use of an idiom, proverb, or cultural reference, including when it can be used with friends.  
**Trigger:** Player chooses “Learn more” beside a line with an explanation.  
**Precondition:** Explanation is attached to the line and loaded.  
**Postcondition:** Player returns to the original screen; progress does not change, apart from audio state.

**Available from:** Story dialogue (UC-08), episode-completion line list (UC-08 step 10), and favorites (UC-09).

**Basic flow:** Player chooses Learn more; pause audio if playing; show term and type (idiom/proverb/cultural reference), literal meaning, actual meaning, usage context and tone (for example, friendly teasing with a hint of affection, not an insult), example Hokkien line and Mandarin meaning with playable audio, and source when a cultural reference has one; player reads and may play example audio; player closes with Close, outside click, or Esc; return to the original screen on the same line without advancing.

**Alternative and exception flows**
- A1: Line has multiple explained terms. List them first and let the player choose.
- A2: Player favorites the line in the explanation. Run UC-09 favorite flow.
- E1: Explanation cannot load (for example, offline and not cached). Explain it cannot be shown; player may close and continue.
- E2: Player believes explanation is wrong. Allow opening a report from the explanation; run UC-11 with the additional “explanation” issue type.

**Rules:** Only terms marked by the content team as idiom, proverb, or cultural reference show Learn more; ordinary lines do not. Explanations use plain language and fit on one screen, avoiding a lecture-like presentation. Opening one does not complete a line or trigger autosave.

## 7. Use Case Relationships

- UC-02 invokes UC-15 for external identity verification.
- UC-02 invokes UC-03 after sign-in when guest data exists.
- Completing dialogue or a choice in UC-08 triggers UC-05 autosave/sync.
- Choosing Learn more from a story or favorites invokes UC-16.
- UC-14 content preparation is performed by the content team with engineer assistance.

## 8. Non-Functional and Quality Requirements

| Area | Current requirement |
|---|---|
| Platform | MVP prioritizes desktop browsers; mobile support is for later consideration. |
| Input | Mouse-first; support Enter/Space, arrow keys, R for choice preview, and Esc. |
| Language presentation | Hokkien dialogue with Mandarin subtitles; no romanization in MVP. |
| Word explanations | Collapsed by default, opened with Learn more, readable on one screen, closable with Esc. |
| Audio | Replay and speed options 0.5×/0.75×/1×; changing speed does not restart; wait for player after playback. |
| Progress saving | Autosave signed-in players after each dialogue or choice. |
| Offline | Play loaded stories; a new story requires a connection. |
| Sync conflicts | Show device, time, and story position for both copies; let player choose a complete data set. |
| Privacy | Line reports can be anonymous; no sign-in or contact information required. |
| Account deletion | Provide a 30-day cancellation waiting period. |
| Usability | First-play instructions can be skipped and revisited from Settings. |

## 9. Open Decisions

1. Hokkien writing conventions: chosen orthography and editorial rules for dialect words and variant characters.
2. Guest-data recovery: whether loss after clearing browser data or changing browser/device is acceptable.
3. Guest/account conflict: whether to offer recovery or a second confirmation before guest data replaces existing account data.
4. Settings scope: which settings are stored and synced.
5. Audio-speed support: which speeds each audio asset supports (the listed options are 0.5×, 0.75×, 1×).
6. Autosave feedback: whether to show saving, saved, or sync-failed states.
7. Conflict details: whether to show differences beyond device, time, and story position.
8. Account deletion: identity confirmation, waiting-period start/end calculation, and completion notification.
9. Report management: retention period, reviewer role, and whether players can see report status.
10. Content publishing and review: story format, quality checks, and publishing workflow.
11. Browser and accessibility requirements: supported browser versions and accessibility standard for subtitles and keyboard operation.
12. Performance and availability targets: load time, sync time, and service availability.
13. Word-explanation scope and review: which terms need explanations, who verifies sources, and whether explanations themselves need audio.

## 10. MVP Acceptance Summary

The MVP is considered to meet current requirements when at least all of the following are available:

- Guest play and Google/Apple sign-in.
- Save or choose between guest and account data after sign-in.
- Browse stories, unlock according to rules, and play them.
- Show Hokkien lines and Mandarin subtitles together; replay and adjust audio speed.
- Favorite lines, view translations, play audio, and unfavorite.
- Preview Hokkien choices by button or R before selection; preview does not select and only one choice plays at a time.
- Open Learn more for eligible lines in story, episode-completion, and favorites screens; view literal and actual meanings, tone/context, and examples.
- Automatically save signed-in progress, settings, and favorites and load them across devices.
- Play loaded stories offline and sync or guide conflict handling after reconnecting.
- Replay completed stories without affecting main progress.
- Submit anonymous line issue reports.
- Sign out, switch accounts, and request account deletion with a 30-day cancellation period.
- Skip first-play instructions and revisit them from Settings.

This document is based on the current requirements discussion. The items in Section 9 remain undecided, especially Hokkien writing conventions and data-retention/conflict rules.
