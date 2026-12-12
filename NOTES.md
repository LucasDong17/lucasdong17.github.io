# School's Helper — Notes

## Run it

1. Copy `.env.example` to `.env` and fill in your MindDo `KEYGEN_URL` and `KEYGEN_TOKEN` there.
2. Start the project with: `node server.js`
3. Open `http://localhost:3000`.

Opening `index.html` directly as a `file:///` page cannot run the AI helper. Use the local server address above or the Vercel link instead.

The AI connects through the server's `getKey()` function and uses `gpt-5.6-luna`.

## Put it online with Vercel

1. Import this GitHub repository as a Vercel project. Keep the project root at the repository root. `vercel.json` selects the **Other** framework and serves the existing files from `.` with no build command.
2. In Vercel Project Settings → Environment Variables, add `KEYGEN_URL` and `KEYGEN_TOKEN` for the environments you deploy. Redeploy after saving them. Do not add these values to GitHub, browser code, or `vercel.json`.
3. Vercel runs `api/coach.js` for `/api/coach`. The browser sends its question there. The function sends a POST to `KEYGEN_URL/api/lookup-key` with `Authorization: Bearer <KEYGEN_TOKEN>`, caches the returned `apiKey` until `expiresAt`, and uses it for the OpenAI request. It refreshes the key once if OpenAI rejects it. The key and token remain on the server. The model online is `gpt-5.6-luna`.

No other Vercel setting is needed. The local `node server.js` helper uses the same MindDo settings in the ignored `.env` file. `.env` remains in `.gitignore`.

The Vercel coach function allows up to 30 seconds for a longer AI answer; the page waits up to 35 seconds. A temporary failure shows built-in support and lets the student try again.

## Current version

- Flashcard Garden has five cards each for math, science, English, and history. Students can see a hint, reveal an answer, and choose Got it or Practice again; every attempt grows a flower, without a score or timer.
- Source Detective has three short clues about checking the CDC survey year, original results, and precise wording. Each clue explains the best source and links to the relevant CDC report.
- My Calm Space offers three colors, three scenes, and optional synthesized soft chimes. Color and scene choices stay in browser storage on that device; sound starts only after a click and stops when leaving the activity.
- Study Planner answers can be saved explicitly on the student's device and reopened after a browser restart. The saved-plan list supports removal; the app stores only the selected answer, not the student's question. Browser storage must be available.
- Math replies convert common raw LaTeX commands into readable symbols, and live AI is instructed to use plain text equations.
- Questions about the CDC sadness statistic use the verified 2025 survey result (33.3%) and show a direct CDC source link. Questions that explicitly ask for 2023 use the 2023 figure instead.
- A visible help button opens the safety dialog with U.S. call/text 988 and call 911 links. The mood check-in and three-tap slow-breath activity do not save personal information or assign a score.
- Tutor quests can be filtered by math, science, English, or history. The quest log shows completed and remaining tutor quests and stations in the current project. Role-play can replay the same situation or start a different one.
- Tutor hints use the live AI when available and a labeled built-in hint otherwise. Requests to write mean or insulting content about classmates are refused and redirected to respectful words.
- Tutor quests earn 20 points on the first correct answer to each quest in a tab. Project quest stations earn 10 points the first time each station is checked. Every 50 points raises the learning level. Replaying a tutor quest or toggling a station does not award points twice. Points and levels stay in the current tab; relaxing games and role-play have no learning score.
- A three-turn group-member role-play level lets students practice different project conversations. “Try a new situation” randomly chooses a different scene from the current one. It uses a dedicated AI role-play mode when connected and clearly labeled, message-aware offline replies otherwise; there are no scores or penalties.
- A gentle project quest builder turns a student's own report, presentation, poster, or creative assignment into five small, checkable stations with an encouraging progress trail and no timer or score. It works without an API key and keeps the project only in the current tab.
- Three short tutor quests in the game hub. Students can check answers, retry, and request a live Math Helper hint. When the API is unavailable, a clearly labeled built-in hint appears instead.
- Four one-tap assistants—Math Helper, Stress Helper, Study Planner, and Friendly Chat—with separate conversation histories, prompts, personalities, and shared safety rules.
- Visual, step-by-step math help across arithmetic, fractions, percentages, linear and quadratic algebra, function graphs, plane and solid geometry, trigonometry, polynomial calculus, descriptive statistics, probability, discrete math, sequences, and introductory linear algebra.
- Optional screenshot and photo attachments with an in-chat preview, image-size protection, privacy guidance, multimodal help when the private AI server is connected, and on-device OCR for clear typed equations when it is offline.
- Warm suggested prompts, clear privacy reminders, and a breathing guide.
- Game hub with the full-screen Hero Wars: Mossvale — Wildfront adventure plus Soft Matches, Water Sort, and Cozy Slider. The relaxing puzzles are untimed and have no score, lives, or failure state.
- Keyboard, mouse, and touch controls.
- Real OpenAI Responses API calls through a local Node server or Vercel function; the API key never enters browser code.
- The full AI instructions in `BRIEF.md` are sent as system instructions on every request.
- Crisis-language and unsafe-request guardrails in both the browser and server.
- Friendly error handling when the key or internet connection is unavailable.
- Responsive design and reduced-motion support.

## Maybe Later

- Let a student paste a real assignment and generate the three stations from it.
- Add text-to-speech, dyslexia-friendly type, and more accessibility settings.
- Add a dedicated computer-algebra service for advanced symbolic proofs, multi-variable calculus, and specialist university mathematics.
- Add a teacher/parent demo view with privacy explanations.
- Add optional voice input only after privacy and parental-consent review.
- Save progress locally without collecting identifying information.
