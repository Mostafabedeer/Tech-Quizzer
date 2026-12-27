---
sessionId: session-261227-171508-woto
---

# Requirements

### Goal
Expand the existing QuizAPI-powered quiz app with useful documented features while keeping the current quiz-taking experience and its category, difficulty, and question-count choices.

### In scope
- Add optional tag filtering to Random Practice.
- Let players choose one or more available question types: multiple choice, true/false, and open-ended.
- Add a Browse Quizzes entry path for selecting a published quiz.
- Show a question’s explanation or reference text after answering, when QuizAPI provides it.
- Let players submit typed responses to open-ended questions for self-check; these responses do not change the numeric score.
- Feed both setup paths into the same active quiz experience.

### Out of scope
- Quiz authoring/import, pagination, persistent score history, and migration to an unverified API version.

### Acceptance criteria
- Existing random quiz category, difficulty, count, timer, progress, scoring, and restart behavior remain available.
- Chosen type filters are honored where the API supports them; unavailable combinations produce a clear no-results state rather than a broken quiz.
- Open-ended answers are not presented as objectively scored when QuizAPI has not supplied a verifiable correct answer.
- Multiple-choice questions allow selecting multiple options regardless of how many correct answers QuizAPI marks; scoring still requires the exact correct answer set.

# Technical Design

### Current Implementation
- `src/api/quizApi.js` calls QuizAPI `/api/v1`; it fetches flattened categories and random questions using category, difficulty, count, and a fixed multiple-choice/true-false type filter. `normalizeQuestions` currently drops question type and explanation and rejects unsupported types.
- `src/components/App.js` renders a step-by-step setup based on status values in `src/contexts/QuizContext.js`.
- `src/components/TagInput.js`, `DifficultyInput.js`, and `LimitInput.js` provide the current category, difficulty, and count setup.
- `src/components/Question.js` and `Options.js` render choice-only questions. `QuizContext.js` calculates numeric points from the selected answer index; `FinishScreen.js` displays the result and session high score.

### Key Decisions
- Use two setup entry paths—Random Practice and Browse Quizzes—and normalize both API paths into the existing shared quiz runner. This keeps source-specific filters clear while preserving the current gameplay.
- Keep existing selectors in Random Practice and add tag selection and multi-select question types. In the published-quiz path, apply only filters supported by QuizAPI and the selected quiz’s available questions.
- Open-ended responses are self-check only and never add or subtract numeric points. Reveal API-provided explanation/reference material when available; do not invent an answer key.
- Do not add authoring or import operations. The current app is a client-side React build, and the README notes that its API key is exposed in the browser bundle.

### Proposed Flow
`App.js` presents the two modes. Random Practice configures category, tags, difficulty, question types, and count before calling the question browse endpoint. Browse Quizzes lists published quizzes, lets the player choose one, then retrieves its questions. Both paths pass normalized question data into `QuizContext.js` and the existing active-quiz UI.

```mermaid
graph LR
A[Choose mode] --> B[Random config]
A --> C[Browse quizzes]
B --> D[QuizAPI adapter]
C --> D
D --> E[Normalize questions]
E --> F[Shared quiz runner]
```

### File Structure
- Update `src/api/quizApi.js` and `src/api/quizApi.test.js` for documented tag/type filters, quiz browsing/question retrieval, and preserving explanation/type metadata.
- Update `src/components/App.js`, `src/contexts/QuizContext.js`, and existing setup components to route both modes and retain the current choices.
- Add focused UI components such as `src/components/QuizModeInput.js`, `src/components/QuizBrowser.js`, and `src/components/QuestionTypeInput.js` where they keep the existing setup components small.
- Update `src/components/Question.js` and `src/components/Options.js`; add `src/components/OpenEndedAnswer.js` for typed responses and self-check controls.

### Risks
QuizAPI may not provide an explanation or verifiable reference answer for every open-ended item. The UI must treat those fields as optional and must not imply correctness or award points when the API cannot establish it.

# Testing

### Validation Approach
- Extend `src/api/quizApi.test.js` to cover request parameters, tag/type filtering, quiz question retrieval, and preservation of optional type/explanation fields.
- Add React Testing Library coverage for mode selection, available question-type multi-selection, quiz browsing, and graceful empty/error states.
- Verify the shared runner handles multiple-choice/true-false scoring as before, shows explanations after answers, and accepts open-ended responses without changing the numeric score.
- Run the test suite and production build after the feature slices are integrated.

# Delivery Steps

### ✓ Step 1: Extend the QuizAPI adapter for the selected features
The API layer returns the metadata needed by both setup paths and preserves question types and explanations.
- Extend `src/api/quizApi.js` normalization to retain question type, optional explanation/reference content, tags, and quiz metadata without accepting malformed questions.
- Add request helpers for published-quiz browsing and fetching a chosen quiz’s questions using the documented QuizAPI endpoints.
- Support API tag and comma-separated question-type filters while retaining the existing category, difficulty, limit, and random parameters.
- Add unit cases in `src/api/quizApi.test.js` for the request contracts, normalized metadata, and unsupported or empty results.

### ✓ Step 2: Add tags and multi-select question types to Random Practice
Random Practice retains its current selectors and can request the player’s chosen tags and question types.
- Update the existing setup flow in `src/components/App.js` and `src/contexts/QuizContext.js` to store the selected mode and filters.
- Extend `src/components/TagInput.js` to expose available tags for the selected category, using documented category/metadata data where available.
- Add `src/components/QuestionTypeInput.js` with multi-select controls for multiple choice, true/false, and open-ended types; keep the difficulty and count steps available.
- Test filter selection, request values, and the no-matching-questions state.

### ✓ Step 3: Add the published-quiz browsing path
Players can choose a published QuizAPI quiz and enter the same shared quiz runner used by Random Practice.
- Add `src/components/QuizModeInput.js` and `src/components/QuizBrowser.js` to choose Browse Quizzes, browse/filter available quizzes, and select one.
- Wire the selected quiz through the new API helpers in `src/api/quizApi.js` and dispatch its normalized questions into `src/contexts/QuizContext.js`.
- Preserve the category/difficulty/count controls in Random Practice; in Browse Quizzes, respect only compatible API/quiz filters and constrain the chosen count to available matching questions.
- Test quiz selection, loading/error/empty states, and handoff into the shared question sequence.

### ✓ Step 4: Render explanations and support open-ended self-check
The shared quiz runner displays supported question types and explanations without falsely scoring free-text responses.
- Update `src/components/Question.js` to render by normalized question type and show explanation/reference material after an answer when present.
- Keep `src/components/Options.js` for multiple-choice and true/false items; add `src/components/OpenEndedAnswer.js` for typed responses and a self-check/reveal action.
- Update `src/contexts/QuizContext.js` so open-ended responses advance the quiz but do not change numeric points; preserve existing scoring for choice questions.
- Test each question-type path, optional explanation/reference content, scoring behavior, and run the complete test suite plus production build.

### ✓ Step 5: Allow multiple selections on every multiple-choice question
Players can toggle multiple options on any multiple-choice question, including questions with one API-marked correct answer.
- Make the multiple-choice UI use toggleable selections and an explicit submit action regardless of the answer key.
- Accept those selections in the reducer and preserve exact-answer-set scoring and post-submit answer reveal.
- Add regression tests for single-correct multi-selection, scoring, and existing true/false single-selection behavior.