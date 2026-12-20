# Four-person group version

The project works as a single integrated baseline. Do not create four disconnected applications. The coursework expects four students contributing meaningfully to practical work and collaborating using GitHub. The following is a proposed future allocation, not a record of contributions already made.

| Member | Main responsibility | Files / deliverables | Suggested genuine improvement |
|---|---|---|---|
| 1 – UX and frontend | Interface, responsive layout, accessibility | client/src/main.jsx, style.css, UX evidence | Test keyboard and mobile, refine focus and spacing; split components into separate files if helpful |
| 2 – Backend and integration | Express API, conversation state, reliability, security | server/app.js, engine.js, client/src/api.js, API tests | Run integration tests, improve error recovery and add regression tests |
| 3 – Content and conversation design | Historical research, branching logic, educational feedback | server/data/story.json, citations, story diagram, engine tests | Verify each fact; add a researched branch and update exhaustive tests |
| 4 – Quality and release | Testing, CI, requirements traceability, production build | tests/, .github/, docs/TESTING.md, build/release | Run browser and security tests, fix a reproducible bug, document outcomes |

Everyone should read the whole project, take part in design decisions, review at least one other member's PR, test the merged version and contribute to the report and demonstration. Member 4 should also make a practical code/test contribution rather than only writing the report.

## GitHub steps (beginner version)

1. Create a GitHub repository using the university's preferred visibility and add the other three students as collaborators. Install Git from https://git-scm.com/downloads. One member opens the extracted project in VS Code, runs `npm install`, then runs the following in the project folder. Replace the example URL with the real repository URL. Do not publish student IDs publicly.

   ```sh
   git init
   git add .
   git commit -m "Add initial AI-assisted project baseline"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
   git push -u origin main
   ```

   If Git asks for name/email, configure your own Git identity. Create an empty repository so there is no unrelated initial commit. GitHub may require sign-in using a credential manager; do not put tokens in the code.
2. Each teammate clones the repo to their own computer with `git clone REAL_REPO_URL`, opens the cloned folder and runs `npm install`. Use the committed lockfile and `npm ci` for repeatable installs.
3. Create real GitHub issues for the changes in the table. Assign owners and acceptance criteria. Agree on the API and story structure together.
4. Each member creates their own branch. Example for member 1:

   ```sh
   git switch main
   git pull origin main
   git switch -c feature/mobile-accessibility
   ```

5. Make actual improvements. Run relevant tests, inspect diffs and commit your changes with a meaningful message:

   ```sh
   git status
   git add client/src/style.css
   git commit -m "Improve mobile choice spacing"
   git push -u origin feature/mobile-accessibility
   ```

6. On GitHub, open a pull request into `main`. Link the issue, describe what changed and attach real evidence. A different student reviews it. Address feedback, then merge once the checks pass. Do not fabricate reviews, backdate commits, attribute existing AI-created files to people who did not write them, or split the initial commit to simulate collaboration.
7. Each member pulls the latest main before starting another issue. Resolve merge conflicts together. The CI workflow runs after the lockfile exists; keep the lockfile committed.
8. At the end, run the full test suite and production build, record the demo, update the report with real PR/issue links and export the source ZIP without `node_modules` or `.git`.

## Report contribution allocation

Member 1: UX and interface design; member 2: architecture, implementation and integration; member 3: project summary, requirements and conversational interaction; member 4: testing, process and evaluation. Everyone verifies the final report, references, AI acknowledgement and peer evaluation. The official peer-evaluation form is individual and must be completed honestly by each student.
