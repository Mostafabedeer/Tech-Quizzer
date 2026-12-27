import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { fetchQuizQuestions, fetchQuizzes } from "../api/quizApi";
import { QuizProvider, useQuiz } from "../contexts/QuizContext";
import QuizError from "./Error";
import LimitInput from "./LimitInput";
import QuestionTypeInput from "./QuestionTypeInput";
import QuizBrowser from "./QuizBrowser";

jest.mock("../api/quizApi", () => ({
  fetchQuizQuestions: jest.fn(),
  fetchQuizzes: jest.fn(),
}));

jest.mock("../hooks/useApiKey", () => ({
  useApiKey: () => "test_api_key",
}));

function QuizFlow() {
  const { dispatch, mode, questions, selectedQuiz, status } = useQuiz();

  return (
    <>
      {status === "pendingForMode" && (
        <button
          onClick={() => dispatch({ type: "selectMode", payload: "browse" })}
        >
          Open quiz browser
        </button>
      )}
      {status === "pendingForQuizBrowser" && <QuizBrowser />}
      {status === "pendingForQuestionTypes" && <QuestionTypeInput />}
      {status === "pendingForLimit" && <LimitInput />}
      {status === "ready" && (
        <button onClick={() => dispatch({ type: "active" })}>Start selected quiz</button>
      )}
      {status === "error" && <QuizError />}
      <output data-testid='quiz-flow'>
        {status}|{mode}|{selectedQuiz?.id || ""}|{questions.length}
      </output>
    </>
  );
}

beforeEach(() => {
  fetchQuizzes.mockReset();
  fetchQuizQuestions.mockReset();
});

test("uses the default count to limit a published quiz", async () => {
  fetchQuizzes.mockResolvedValue([
    {
      id: "quiz_1",
      title: "JavaScript Basics",
      description: "Core concepts",
      category: "JavaScript",
      difficulty: "Easy",
      tags: ["javascript"],
      questionCount: 2,
    },
  ]);
  fetchQuizQuestions.mockResolvedValue([
    {
      question: "What is a variable?",
      type: "MULTIPLE_CHOICE",
      difficulty: "Easy",
      answers: [
        { text: "A named value", isCorrect: true },
        { text: "A function", isCorrect: false },
      ],
      tags: [],
    },
    {
      question: "Explain a closure.",
      type: "OPEN_ENDED",
      difficulty: "Medium",
      answers: [],
      tags: [],
    },
    {
      question: "What is a callback?",
      type: "OPEN_ENDED",
      difficulty: "Medium",
      answers: [],
      tags: [],
    },
  ]);

  render(
    <QuizProvider>
      <QuizFlow />
    </QuizProvider>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Open quiz browser" }));
  fireEvent.click(await screen.findByRole("button", { name: "Choose quiz" }));

  expect(
    await screen.findByText("Choose one or more types for your quiz."),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));

  expect(screen.getByText("From: JavaScript Basics")).toBeInTheDocument();
  expect(screen.getByRole("combobox").querySelectorAll("option")).toHaveLength(3);
  expect(screen.getByRole("combobox").value).toBe("1");
  expect(screen.getByTestId("quiz-flow")).toHaveTextContent(
    "pendingForLimit|browse|quiz_1|3",
  );
  expect(fetchQuizQuestions).toHaveBeenCalledWith({
    quizId: "quiz_1",
    apiKey: "test_api_key",
  });

  fireEvent.click(screen.getByRole("button", { name: "Continue" }));
  expect(screen.getByTestId("quiz-flow")).toHaveTextContent("ready|browse|quiz_1|1");
  fireEvent.click(screen.getByRole("button", { name: "Start selected quiz" }));
  expect(screen.getByTestId("quiz-flow")).toHaveTextContent("active|browse|quiz_1|1");
});

test("shows an empty state when no published quizzes are returned", async () => {
  fetchQuizzes.mockResolvedValue([]);

  render(
    <QuizProvider>
      <QuizFlow />
    </QuizProvider>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Open quiz browser" }));

  expect(
    await screen.findByText("No published quizzes are available."),
  ).toBeInTheDocument();
});

test("shows an API error when published quizzes cannot be loaded", async () => {
  fetchQuizzes.mockRejectedValue(new Error("Quiz list unavailable"));

  render(
    <QuizProvider>
      <QuizFlow />
    </QuizProvider>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Open quiz browser" }));

  expect(await screen.findByText("Quiz list unavailable")).toBeInTheDocument();
});