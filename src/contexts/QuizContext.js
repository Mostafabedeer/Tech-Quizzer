import { createContext, useContext, useReducer } from "react";

// 1) Create a context
const QuizContext = createContext();

const SEC_PER_SECOND = 30;
const POINTS_BY_DIFFICULTY = {
  Easy: 5,
  Medium: 15,
  Hard: 30,
  Expert: 40,
};

function areAnswerSetsEqual(selectedAnswers, correctAnswers) {
  return (
    selectedAnswers.length === correctAnswers.length &&
    selectedAnswers.every((answerIndex) => correctAnswers.includes(answerIndex))
  );
}

const initialState = {
  questions: [],
  //pending, loading, error, active, finished, restart
  status: "pendingForMode",
  mode: null,
  selectedQuiz: null,
  tag: null,
  tags: [],
  questionTypes: ["MULTIPLE_CHOICE"],
  limit: 0,
  difficulty: null,
  index: 0,
  answer: null,
  selectedAnswers: [],
  points: 0,
  highScore: 0,
  secondesRemining: null,
  error: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "selectMode":
      return {
        ...state,
        status:
          action.payload === "browse" ? "pendingForQuizBrowser" : "pendingForTag",
        mode: action.payload,
        selectedQuiz: null,
        questions: [],
        error: null,
      };
    case "backToMode":
      return {
        ...state,
        status: "pendingForMode",
        mode: null,
        selectedQuiz: null,
        questions: [],
        error: null,
      };
    case "addTag":
      return {
        ...state,
        status: "pendingForDifficulty",
        tag:
          typeof action.payload === "string"
            ? action.payload
            : action.payload.category,
        tags:
          typeof action.payload === "string" ? [] : action.payload.tags,
      };
    case "addDifficulty":
      return {
        ...state,
        status: "pendingForQuestionTypes",
        difficulty: action.payload,
      };
    case "addQuestionTypes":
      const selectedQuestions =
        state.mode === "browse"
          ? state.questions.filter((question) =>
              action.payload.includes(question.type),
            )
          : state.questions;

      if (state.mode === "browse" && selectedQuestions.length === 0) {
        return {
          ...state,
          status: "error",
          error: "No questions in this quiz match the selected question types.",
        };
      }

      return {
        ...state,
        status: "pendingForLimit",
        questionTypes: action.payload,
        questions: selectedQuestions,
      };

    case "quizSelected":
      if (action.payload.questions.length === 0) {
        return {
          ...state,
          status: "error",
          error: "This published quiz has no supported questions.",
        };
      }
      return {
        ...state,
        status: "pendingForQuestionTypes",
        selectedQuiz: action.payload.quiz,
        questions: action.payload.questions,
      };

    case "dataReceived":
      if (action.payload.length === 0) {
        return {
          ...state,
          questions: [],
          status: "error",
          error:
            "No questions matched your filters. Try changing the selected tags or question types.",
        };
      }
      return {
        ...state,
        questions: action.payload,
        secondesRemining: action.payload.length * SEC_PER_SECOND,
        status: "ready",
      };
    case "ready": {
      const limit =
        state.mode === "browse"
          ? Math.max(
              1,
              Math.min(Number(action.payload) || 1, state.questions.length),
            )
          : action.payload;

      return {
        ...state,
        limit,
        questions:
          state.mode === "browse"
            ? state.questions.slice(0, limit)
            : state.questions,
        secondesRemining:
          state.mode === "browse"
            ? limit * SEC_PER_SECOND
            : state.secondesRemining,
        status: "ready",
      };
    }
    case "active":
      return {
        ...state,
        status: "active",
      };
    case "dataFailed":
      return {
        ...state,
        status: "error",
        error: action.payload,
      };

    case "restart":
      return {
        ...state,
        status: "pendingForMode",
        mode: null,
        selectedQuiz: null,
        questions: [],
        tag: null,
        tags: [],
        questionTypes: ["MULTIPLE_CHOICE"],
        difficulty: null,
        limit: 0,
        index: 0,
        answer: null,
        selectedAnswers: [],
        points: 0,
        secondesRemining: null,
      };
    case "finish":
      return {
        ...state,
        status: "finished",
        highScore:
          state.points > state.highScore ? state.points : state.highScore,
      };
    case "newAnswer": {
      const curQuestion = state.questions.at(state.index);
      if (
        curQuestion.type !== "TRUE_FALSE" ||
        state.answer !== null ||
        !Number.isInteger(action.payload) ||
        action.payload < 0 ||
        action.payload >= curQuestion.answers.length
      ) {
        return state;
      }
      const correctIndex = curQuestion.answers.findIndex(
        (answer) => answer.isCorrect,
      );

      return {
        ...state,
        answer: action.payload,
        points:
          action.payload === correctIndex
            ? state.points +
              (POINTS_BY_DIFFICULTY[curQuestion.difficulty] || 0)
            : state.points,
      };
    }
    case "toggleAnswer": {
      const curQuestion = state.questions.at(state.index);
      if (
        curQuestion.type !== "MULTIPLE_CHOICE" ||
        state.answer !== null ||
        !Number.isInteger(action.payload) ||
        action.payload < 0 ||
        action.payload >= curQuestion.answers.length
      ) {
        return state;
      }

      const selectedAnswers = state.selectedAnswers.includes(action.payload)
        ? state.selectedAnswers.filter((index) => index !== action.payload)
        : [...state.selectedAnswers, action.payload];

      return { ...state, selectedAnswers };
    }
    case "submitMultipleAnswer": {
      const curQuestion = state.questions.at(state.index);
      if (
        curQuestion.type !== "MULTIPLE_CHOICE" ||
        state.answer !== null ||
        state.selectedAnswers.length === 0
      ) {
        return state;
      }

      const correctAnswers = curQuestion.answers.flatMap((answer, index) =>
        answer.isCorrect ? [index] : [],
      );

      return {
        ...state,
        answer: state.selectedAnswers,
        points: areAnswerSetsEqual(state.selectedAnswers, correctAnswers)
          ? state.points + (POINTS_BY_DIFFICULTY[curQuestion.difficulty] || 0)
          : state.points,
      };
    }
    case "newTextAnswer":
      const currentQuestion = state.questions.at(state.index);
      if (
        currentQuestion.type !== "OPEN_ENDED" ||
        typeof action.payload !== "string" ||
        !action.payload.trim()
      ) {
        return state;
      }
      return {
        ...state,
        answer: action.payload.trim(),
      };
    case "nextQuestion":
      return {
        ...state,
        index: state.index + 1,
        answer: null,
        selectedAnswers: [],
      };
    case "timeOut":
      return {
        ...state,
        secondesRemining: null,
        highScore:
          state.points > state.highScore ? state.points : state.highScore,
        status: "finished",
      };
    default:
      throw new Error("unkonwn action");
  }
}

function QuizProvider({ children }) {
  const [
    {
      tag,
      tags,
      mode,
      selectedQuiz,
      questionTypes,
      difficulty,
      limit,
      questions,
      status,
      index,
      answer,
      selectedAnswers,
      points,
      highScore,
      secondesRemining,
      error,
    },
    dispatch,
  ] = useReducer(reducer, initialState);

  return (
    <QuizContext.Provider
      value={{
        tag,
        tags,
        mode,
        selectedQuiz,
        questionTypes,
        difficulty,
        limit,
        questions,
        status,
        index,
        answer,
        selectedAnswers,
        points,
        highScore,
        secondesRemining,
        error,
        dispatch,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
}

function useQuiz() {
  const context = useContext(QuizContext);
  if (context === undefined) {
    throw new Error("useQuiz must be used within a QuizProvider");
  }
  return context;
}

export { QuizProvider, useQuiz };
