# Editing Inside the Atom

Open [the reading](../src/atom/en.md) in GitHub and use the pencil icon. Keep each unique `##` key on its own line. Write plain paragraphs separated by blank lines. The reader supports this subset of Markdown only. The backwards and solution sections appear under expandable headings.

Edit [the lesson data](../src/atom/en.json) to revise prompts, buttons, prediction options, the challenge and references. Keep the interpolation tokens in double braces. For each set of choices, mark one answer with `"correct": true` and the others with `"correct": false`. Predictions share `match`, `mismatch` and `result` messages. Give each challenge answer its own `feedback` explaining which count matters. Keep the demonstration about carbon-12 and carbon-13. Changing the interactive model itself requires code.

Check particle counts and definitions against OpenStax Chemistry 2e §2.3 and the CIAAW isotope table listed in the lesson. When revising a claim, add or update its source in `references` with a numbered label and HTTPS URL. Match the bracketed numbers next to each claim and figure to those labels. Both files ship with the app. Opening an external reference requires a connection.

Propose the changes in a pull request. In the preview choose Explore lessons, then Start lesson. Allow one minute per stage and extra time to calculate the nitrogen example. Try both neutron controls, check each wrong answer and finish with the correct one. Expand Sources and check the links. If tested wording or examples change, update the expected learner-facing text in [the Playwright scenario](../e2e/atom.spec.ts). Locally run `npm run build` then `npm run e2e -- atom`.
