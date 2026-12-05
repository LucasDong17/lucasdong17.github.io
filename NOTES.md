# School's Helper — Notes

## Run it

1. Copy `.env.example` to `.env` and put your OpenAI API key after `OPENAI_API_KEY=`.
2. Start the project with: `node server.js`
3. Open `http://localhost:3000`.

The AI model is `gpt-5-mini` by default. You can change it with `OPENAI_MODEL` in `.env`.

## Put it online with Vercel

1. Import this GitHub repository as a Vercel project. Keep the project root at the repository root. `vercel.json` selects the **Other** framework and serves the existing files from `.` with no build command.
2. In Vercel Project Settings → Environment Variables, add `KEYGEN_URL` and `KEYGEN_TOKEN` for the environments you deploy. Redeploy after saving them. Do not add these values to GitHub, browser code, or `vercel.json`.
3. Vercel runs `api/coach.js` for `/api/coach`. The browser sends its question there. The function calls `KEYGEN_URL` with `Authorization: Bearer <KEYGEN_TOKEN>`, expects JSON containing `key` (also accepts `apiKey` or `api_key`), and uses that key for the OpenAI request. The key and token remain on the server. The model online is `gpt-5-mini`.

No other Vercel setting is needed. The local `node server.js` helper still uses `OPENAI_API_KEY` in the ignored `.env` file. `.env` remains in `.gitignore`.

## Current version

- A three-turn group-member role-play level lets students practice different project conversations. “Try a new situation” randomly chooses a different scene from the current one. It uses a dedicated AI role-play mode when connected and clearly labeled, message-aware offline replies otherwise; there are no scores or penalties.
- A gentle project quest builder turns a student's own report, presentation, poster, or creative assignment into five small, checkable stations with an encouraging progress trail and no timer or score. It works without an API key and keeps the project only in the current tab.
- Three short tutor quests in the game hub. Students can check answers, retry, and request a live Math Helper hint. When the API is unavailable, a clearly labeled built-in hint appears instead.
- Four one-tap assistants—Math Helper, Stress Helper, Study Planner, and Friendly Chat—with separate conversation histories, prompts, personalities, and shared safety rules.
- Visual, step-by-step math help across arithmetic, fractions, percentages, linear and quadratic algebra, function graphs, plane and solid geometry, trigonometry, polynomial calculus, descriptive statistics, probability, discrete math, sequences, and introductory linear algebra.
- Optional screenshot and photo attachments with an in-chat preview, image-size protection, privacy guidance, multimodal help when the private AI server is connected, and on-device OCR for clear typed equations when it is offline.
- Warm suggested prompts, clear privacy reminders, and a breathing guide.
- Game hub with the full-screen Hero Wars: Mossvale — Wildfront adventure plus Soft Matches, Water Sort, and Cozy Slider. The relaxing puzzles are untimed and have no score, lives, or failure state.
- Keyboard, mouse, and touch controls.
- Real OpenAI Responses API calls through a local Node server; the API key never enters browser code.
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
