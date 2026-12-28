<div align="center">
  <img src="public/tech_quizzer_logo.png" alt="Tech Quizzer logo" width="180" />
  <h1>Tech Quizzer</h1>
  <p>Interactive Technology Quiz Platform</p>
  <p><a href="https://tech-quizzer.vercel.app/">Try the live demo</a></p>
</div>

## Project Overview

Tech Quizzer is a React quiz app powered by [QuizAPI](https://quizapi.io/). Create a custom practice session by choosing a category, optional tags, difficulty, question types, and quiz length, or browse and search published quizzes.

## Features

- **Random practice:** Filter questions by category, tags, and difficulty.
- **Quiz library:** Browse published quizzes and search by title, description, category, or tag.
- **Flexible question sets:** Choose multiple-choice, true/false, and open-ended questions, then set a quiz length of up to 30 questions.
- **Timed sessions:** Follow your progress and see a score summary when you finish.
- **Open-ended responses:** Type an answer for self-check; open-ended questions are not automatically scored.

## Getting Started

### Requirements

- [Node.js](https://nodejs.org/) and npm
- A [QuizAPI](https://quizapi.io/) API key for loading questions and published quizzes

### Install

From the project root, install the locked dependencies:

```bash
npm ci
```

Create a `.env.local` file in the project root and add your QuizAPI key:

```text
REACT_APP_QUIZAPI_KEY=your_api_key
```

`.env.local` is excluded by `.gitignore`. Restart the development server after changing environment variables.

Start the app:

```bash
npm start
```

The app opens at [http://localhost:3000](http://localhost:3000).

## Available Scripts

| Command          | Description                                               |
| ---------------- | --------------------------------------------------------- |
| `npm start`      | Run the development server.                               |
| `npm test`       | Run the test suite in watch mode.                         |
| `npm run build`  | Create an optimized production build in `build/`.         |
| `npm run deploy` | Build and publish the `build/` directory to GitHub Pages. |

## API Key Security

Create React App embeds variables prefixed with `REACT_APP_` in the browser bundle. The QuizAPI key is therefore visible to users and must not be treated as a private secret. Never commit a real key; if a key has been exposed, revoke it and issue a replacement. For deployments that require a confidential key, route API requests through a server-side proxy instead of exposing the key in the client.

## Project Structure

```text
public/                 Static assets and app metadata
src/
  api/                  QuizAPI requests and response normalization
  components/            Quiz setup, gameplay, and results UI
  contexts/              Quiz state and actions
  hooks/                 Shared React hooks
```

## Built With

- **Frontend:** JavaScript, HTML5, CSS3, [React](https://react.dev/) 19, and React DOM 19
- **Build tooling:** [Create React App](https://create-react-app.dev/) (`react-scripts`) and npm
- **Quiz data:** [QuizAPI](https://quizapi.io/)
- **Testing:** Jest and [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/)
- **Deployment:** GitHub Pages via `gh-pages`
