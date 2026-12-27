# Reactor Lab learning design

Reactor Lab is a personal, open-source mobile project for science enthusiasts with high school physics knowledge and university students.

## Learning path

A cinematic introduction leads directly into an experiment. Returning learners see a dashboard with progress, challenges and available reactors.

Foundations cover atomic structure, binding energy, fission and fusion, neutron interactions and thermodynamics. Reactor courses start with PWR and BWR. Later topics include CANDU, RBMK, advanced gas-cooled reactors, fast reactors, molten salt reactors and fusion. Comparative lessons connect the physics across designs. Historical case studies cover Three Mile Island, Chernobyl and Fukushima, distinguishing established evidence from uncertainty.

## Lessons

Each 5–10 minute lesson follows five stages. Learners discover a phenomenon, predict an outcome, experiment, examine the explanation and demonstrate mastery in a challenge. Explanations unfold from visual intuition through equations and worked examples to derivations, assumptions and exercises.

The interactive lab combines 3D cutaways, 2D animations and simplified mathematical models. An illustrated reference supports the guided lessons.

## Progress

XP and mastery unlock reactors and experiments. Placement tests let experienced learners bypass prerequisites. Keep rewards understated with progress bars and achievements.

## Mobile experience

Use a dark-only palette of deep navy, teal and coral. Pair minimalist typography and generous spacing with the storytelling of a science museum. Present reactors as stylized low-poly cutaways.

Home shows progress and recommendations. Learn contains the curriculum. Lab hosts experiments and interactive models. Library collects equations, glossary entries, history and reference material. Use these four tabs for primary navigation and open settings from the profile icon.

Default to portrait and support landscape for experiments and 3D exploration. Drag to rotate, pinch to zoom, tap to learn a component’s purpose and double-tap to focus on it. A slider reveals cross-sections. Provide a reset button and accessible button alternatives for gestures.

Offer independent controls for subtle sound effects and haptic feedback.

## Physics and scientific credibility

Cover atomic physics, nuclear physics, neutron physics, thermodynamics, energy conversion, radiation, materials science, environmental science and safety. Introduce these topics progressively.

Combine conceptual illustrations with simplified mathematical models based on established physical laws. Explain each model’s assumptions and limits. Support guided experiments, open exploration of individual phenomena and prediction challenges with visual explanations.

Let learners tap equation symbols for definitions and units. Animate derivations step by step alongside synchronized graphs and worked examples. Connect five scales of observation, from the power station through the reactor system, individual components and material structure to atomic and subatomic phenomena.

Let learners select two reactor families and compare their underlying principles with synchronized illustrations. A personal scientific notebook saves experiments, observations, notes, graphs and bookmarked equations so learners can revisit predictions alongside outcomes.

Cite sources alongside individual claims, equations and illustrations and collect them in a bibliography. Draw on textbooks, university publications and authoritative sources such as the IAEA and US NRC.

## Platforms and architecture

Prioritize Android and iOS, with web access for larger screens. Bundle foundational lessons and the first reactor models for offline use. Offer additional courses and models as downloadable content packs. Store progress and notebook entries locally in the first release. Later, offer optional accounts for cross-device synchronization.

Maintain one application in one repository. Separate navigation and settings, learning and progression, physics models, visualization, educational content, the scientific notebook and storage into seven modules. Keep physics calculations independent of rendering.

Maintain lessons in Markdown and JSON on GitHub. Launch in English and support future translation of text, notation conventions and scientific terms from the start.

The planned license is MIT for application code and CC BY-SA 4.0 for original educational content and illustrations. Third-party materials retain their own terms.

## First release — Foundations

Include the home dashboard, interactive onboarding, offline lessons, progress tracking, interactive equations, a basic scientific notebook and interactive 3D models comparing PWR and BWR designs. Include the three experiments below. Defer synchronization, historical case studies and further reactor families.

1. Inside the Atom — atomic structure and isotopes
2. Radioactivity — spontaneous decay and half-life
3. Where Energy Comes From — mass-energy equivalence and binding energy
4. Splitting the Atom — fission
5. From Heat to Electricity — energy conversion
6. Two Ways to Make Steam — comparing PWR and BWR designs

Use React, TypeScript, Vite and Capacitor with Tailwind CSS, Motion and Zustand. Use Three.js with React Three Fiber, KaTeX for mathematics and D3 for graphs. Use Dexie over IndexedDB for local data and i18next for translations. Run Vitest and Playwright through GitHub Actions.

Build procedural models first. Add Blender assets exported as GLB only when they improve clarity without delaying development.

Track work in a GitHub specification with linked implementation issues, dependencies and milestones. Sequence delivery as follows.

1. Establish the design system and application foundation.
2. Validate 3D performance on physical mobile devices before committing to the stack.
3. Complete the first lesson and experiment.
4. Build curriculum and progression.
5. Finish lessons and comparisons.
6. Complete the notebook, accessibility and offline support.
7. Test performance and package mobile builds.
8. Publish the release.

## Approved experiments

Each experiment lets learners make a prediction, explore freely or follow guided steps, review the explanation and answer a new question. Reset restores the initial conditions.

| Experiment | Learner action | Evidence of understanding |
| --- | --- | --- |
| Control Rods | Compare raised, partially inserted and deeply inserted rods from the same initial state. | Explain how neutron absorption reduces fission heating and why decay heat persists. |
| Boiling Point | Change pressure and compare the boiling point of pure water with its initial temperature. | Predict whether water can remain liquid under a different pressure. |
| Energy Conversion | Vary conversion efficiency for a fixed heat input. | Account for electricity and rejected heat, then work backward from a desired output. |

Control Rods replaces the standalone Half-Life experiment. Half-life remains part of Radioactivity. The rod illustration shows qualitative trends. Symbol counts do not measure power or temperature.
