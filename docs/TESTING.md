# Testing and evidence

## Executed in the authoring environment

Node 22.16.0; `npm test`: 13 passed, 0 failed. Exhaustive exploration visited 862 valid states across all 15 dialogue nodes and 312 complete choice sequences. These are paths, not 312 unique narrative endings. See `engine-test-results.txt` for exact output. JavaScript syntax checks for server, API helper and dev launcher passed. Package registry lookup failed with EAI_AGAIN (DNS); `npm install`, Express integration tests, Vite build and browser checks were not possible here.

## Automated tests to run locally

Run `npm install`, `npm run test:all`, `npm run build`. Save the output (e.g. screenshot the terminal). Engine tests check navigation, branching, invalid paths, score, duplicate discovery, undo, determinism, endings and exhaustive reachability. API tests check start, choice, resume, malformed and oversized requests, invalid paths, score tampering, unknown endpoints and security headers. Do not report these as passed until actually run.

## Browser acceptance checklist

Run `npm run dev`. Enter results and evidence filenames in the blank columns; repeat any failed case after a fix. Use Chrome/Edge and one additional browser if available.

| ID | Action | Expected result | Actual result/evidence |
|---|---|---|---|
| M01 | Visit homepage on desktop | Welcome scene, two choices, 0/3 discoveries | Pending |
| M02 | Life route, continue; then choose ichthyosaur and marine reptile | Correct feedback; notebook 1/3, score 1/1 | Pending |
| M03 | Return, choose plesiosaur and insist without evidence | Helpful feedback, notebook 2/3, score 1/2 | Pending |
| M04 | Return, choose pterosaur and flying reptile | Notebook 3/3, score 2/3; completed branches hidden | Pending |
| M05 | Finish, name collector | Complete notebook and credited reflection | Pending |
| M06 | Restart; collect only one fossil, finish without credit | Alternative reflection and partial notebook | Pending |
| M07 | Undo last choice, refresh | Previous state restored, then unchanged on refresh | Pending |
| M08 | Cancel Restart, then accept | Cancel preserves; accept clears notebook | Pending |
| M09 | Disable network in DevTools, click a choice; restore network and retry | Error shown, previous progress intact, retry advances once | Pending |
| M10 | At 320, 375, 768 and 1440 px widths | No horizontal overflow; controls readable and usable | Pending |
| M11 | Use Tab, Shift+Tab, Enter and Space without mouse | Visible focus, accessible skip link and controls; new chapter receives focus | Pending |
| M12 | Inspect accessibility tree and run browser accessibility audit | Named controls, heading order, labelled progress; no serious issues | Pending |
| M13 | Open scene sources and transcript | Correct source links, complete transcript, no raw HTML from user data | Pending |
| M14 | In production build open port 3001 | Same interaction works; no console errors | Pending |
| M15 | Edit localStorage key `fossil-hunter-v1` to `["bad"]`, refresh | Invalid history resets and notice displayed | Pending |
| M16 | Click choice repeatedly/quickly | One transition per accepted request; no double awards | Pending |
| M17 | Browser Network tab: time 20 local choices | Record p95; goal <500 ms after first load on normal laptop | Pending |
| M18 | Run `npm audit` | Record findings; review and fix compatible vulnerabilities | Pending |
| M19 | Block site storage, start and choose | Conversation works; warning that progress cannot be saved | Pending |

Suggested evidence: desktop and mobile screenshots, correct and incorrect answer screenshots, both endings, terminal test results, network response screenshot, accessibility audit and actual issue/PR links. Keep evidence genuine. Do not claim WCAG conformance from automated tests alone.
