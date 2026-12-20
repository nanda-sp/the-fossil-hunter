# The Fossil Hunter

An interactive historical conversation with Mary Anning. Explore three fossil discoveries, answer questions, build a notebook and decide how to credit a collector. The dialogue is fictional, based on historical sources, not direct quotations. No AI service, account, API key or database is needed.

## 1. Run it for the first time (Windows or Mac)

1. Download the ZIP and extract it. On Windows: right-click the ZIP and choose **Extract All**. Do not run it from inside the ZIP.
2. Install the **LTS** version of Node.js from https://nodejs.org/en/download (Node 22.12 or newer; Node 24 LTS is also suitable). Keep the default installer options. Node includes npm, the tool that installs JavaScript packages.
3. Install Visual Studio Code from https://code.visualstudio.com/ if you do not already have a code editor.
4. Open VS Code. Select **File > Open Folder** and choose the extracted `mary-anning` folder (the one containing `package.json` and this README).
5. Select **Terminal > New Terminal** from the top menu. This opens a command window inside the project folder. On Windows, if PowerShell blocks npm scripts, choose **Command Prompt** from the terminal dropdown. Do not change security policies just to run npm.
6. Run these two commands, one at a time. Press Enter after each:

   ```sh
   node -v
   npm -v
   ```

   You should see two version numbers. If either command is not recognised, close and reopen VS Code after installing Node.
7. Install the project packages (requires internet the first time):

   ```sh
   npm install
   ```

   This creates `node_modules` and `package-lock.json`. Keep the lockfile for the team and commit it to GitHub. Do not commit `node_modules`. If npm reports security issues, read `npm audit` and apply compatible fixes with the team; avoid `npm audit fix --force` without reviewing the changes.
8. Start both the frontend and backend using one command:

   ```sh
   npm run dev
   ```

   Keep the terminal open. Vite normally displays `http://127.0.0.1:5173` (or localhost). The backend listens on port 3001. No second terminal is needed.
9. Open Chrome, Edge, Firefox or Safari and type **http://127.0.0.1:5173** into the address bar. The project should open. Do not double-click the HTML file: the application needs the server.
10. Click **Show me your discoveries**. Choose a fossil, answer a question, return to the notebook and repeat. Select **Finish the expedition** once you have at least one discovery. Try both final decisions. Refresh the page to check the saved progress; use Undo or Restart to try another path.
11. To stop the project, go back to the terminal and press **Ctrl+C**. To reopen it another day, open the same folder and run `npm run dev` again. You do not need to reinstall unless dependencies changed.

## 2. Test and build it

Stop the dev server first or use a second terminal in the same folder.

```sh
npm test
npm run test:api
npm run build
npm start
```

- `npm test` checks the conversation engine. It works even without installing external packages because it uses Node's built-in test runner.
- `npm run test:api` checks the actual Express endpoints, error handling and HTTP headers. It requires installed packages.
- `npm run build` makes a production frontend in `dist/`.
- `npm start` serves the production frontend and API together. Open **http://127.0.0.1:3001**. Stop with Ctrl+C. Run the build again after editing the frontend.
- `npm run test:all` runs both automated suites in one command.
- `docs/TESTING.md` contains browser/mobile tests to complete and record. `docs/engine-test-results.txt` contains the actual engine test output from the build environment. Package installation was blocked by registry DNS, so Express tests, production build and browser checks have not been executed there. Run them locally before submitting. No lockfile is supplied because npm could not resolve dependencies.

## 3. If something goes wrong

| Problem | What to do |
|---|---|
| `npm` or `node` not recognised | Install Node LTS and restart VS Code. |
| `npm.ps1 cannot be loaded` | Switch the VS Code terminal to Command Prompt, or use `npm.cmd`. |
| `ENOENT` / cannot find package.json | Open the folder that contains `package.json`, not its parent or `client` subfolder. |
| `EAI_AGAIN`, `ENOTFOUND`, or npm network error | Check internet and that https://registry.npmjs.org is accessible. Retry on a working network. Do not disable certificate verification. |
| Port 5173 or 3001 already in use | Stop the other running project/terminal, then run `npm run dev` again. |
| Unable to continue / failed to fetch | Check that both services are running in the terminal. Visit http://127.0.0.1:3001/api/health (should show `{"status":"ok"}`). Then retry the choice. |
| Old progress after editing JSON | Use Restart. Invalid stored paths are reset automatically. |
| Blank page | Confirm `npm install` succeeded; use the Vite URL, not a file path. Open browser Developer Tools > Console and check errors. |

## 4. Where everything is

```text
mary-anning/
  package.json                 dependencies and run commands
  vite.config.js               frontend build and API proxy
  scripts/dev.js               starts both services
  client/
    index.html                 browser entry point
    src/main.jsx               React interface and state
    src/api.js                 calls the server and saves choice history
    src/style.css              visual layout and responsive design
  server/
    index.js                   starts Express
    app.js                     API routes, validation and security headers
    engine.js                  conversation rules and path reconstruction
    data/story.json            story, choices, discoveries and citations
  tests/                       engine and API tests
  docs/                        report draft, testing, demo and group guides
  .github/workflows/check.yml  team CI checks
```

## 5. Understand how it works

React shows the current dialogue and choices. When you click a button it sends the choice ID and previous choice IDs to Express. The backend reads `story.json`, reconstructs the valid state and checks whether that choice is allowed. It sends back the next scene, notebook, score and available choices. React updates the screen. The browser stores only the choice history in localStorage, so refreshing and undoing both reconstruct state through Express. There is no account, secret, database, LLM or free-text AI chat.

Want to edit the conversation? Start with `server/data/story.json`. Each scene has an ID, a chapter, text and choices. Each choice links to another scene using `next`. `missing` hides a branch once its discovery is collected; `minimum` gates the finish option; `award` records a discovery. After changes, run `npm test` and update the expected exhaustive-path counts if the graph intentionally changes. Edit styling in `client/src/style.css`.

## 6. Group and submission

- Read `docs/GROUP_GUIDE.md` for the suggested four-person division and GitHub steps. Each member must genuinely make and review changes; the baseline alone is not evidence of group development.
- Read `docs/REPORT_DRAFT.pdf` for a report in the headings visible in the assignment screenshots. Copy its material into the official template supplied on Brightspace if necessary. Fill in real names, IDs, repository URL, results, screenshots and contribution evidence. The actual editable template was not attached. Keep the final report within 12 pages excluding references.
- Follow `docs/DEMO_GUIDE.md` to record the actual MP4 (maximum six minutes). The supplied guide is not a video recording.
- Every team member completes the official individual peer evaluation separately using the supplied university form. Do not invent contribution records.
- Submit the final source ZIP (exclude `node_modules`), real demonstration MP4, final PDF report and individual peer evaluation as the assignment directs.
- AI assistance must be acknowledged. See `docs/AI_ACKNOWLEDGEMENT.md` and update it to reflect actual use by your team.
