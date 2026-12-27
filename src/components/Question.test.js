import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { useEffect } from "react";
import { QuizProvider, useQuiz } from "../contexts/QuizContext";
import { useTotalPoints } from "../hooks/useTotalPoints";
import FinishScreen from "./FinishScreen";
import NextBtn from "./NextBtn";
import Question from "./Question";

const multipleChoiceQuestion = {
  question: "Which command lists files?",
  type: "MULTIPLE_CHOICE",
  difficulty: "Easy",
  answers: [
    { text: "cd", isCorrect: false },
    { text: "ls", isCorrect: true },
  ],
  explanation: "The ls command lists directory contents.",
};

const trueFalseQuestion = {
  question: "The ls command lists files.",
  type: "TRUE_FALSE",
  difficulty: "Easy",
  answers: [
    { text: "True", isCorrect: true },
    { text: "False", isCorrect: false },
  ],
};

const multiAnswerQuestion = {
  question: "Which are JavaScript primitive types?",
  type: "MULTIPLE_CHOICE",
  difficulty: "Easy",
  answers: [
    { text: "string", isCorrect: true },
    { text: "number", isCorrect: true },
    { text: "array", isCorrect: false },
  ],
  explanation: "Strings and numbers are primitive values.",
};

const openEndedQuestions = [
  {
    question: "Explain a closure.",
    type: "OPEN_ENDED",
    difficulty: "Medium",
    answers: [],
    explanation: "A closure retains access to its lexical scope.",
  },
  {
    question: "What is a promise?",
    type: "OPEN_ENDED",
    difficulty: "Easy",
    answers: [],
    explanation: null,
  },
];

function QuizState() {
  const { points, status } = useQuiz();
  const totalPoints = useTotalPoints();

  return (
    <>
      <output data-testid='quiz-score'>{points}/{totalPoints}</output>
      {status === "active" && (
        <>
          <Question />
          <NextBtn />
        </>
      )}
      {status === "finished" && <FinishScreen />}
    </>
  );
}

function SeedQuiz({ questions }) {
  const { dispatch } = useQuiz();

  useEffect(() => {
    dispatch({ type: "dataReceived", payload: questions });
    dispatch({ type: "active" });
  }, [dispatch, questions]);

  return null;
}

function renderQuiz(questions) {
  return render(
    <QuizProvider>
      <SeedQuiz questions={questions} />
      <QuizState />
    </QuizProvider>,
  );
}

test("keeps choice scoring and reveals its explanation after answering", () => {
  renderQuiz([multipleChoiceQuestion]);

  fireEvent.click(screen.getByRole("button", { name: "ls" }));
  expect(screen.getByTestId("quiz-score")).toHaveTextContent("0/5");
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));

  expect(
    screen.getByText("The ls command lists directory contents."),
  ).toBeInTheDocument();
  expect(screen.getByTestId("quiz-score")).toHaveTextContent("5/5");
  expect(screen.getByRole("button", { name: "Finish quiz" })).toBeInTheDocument();
});

test("formats code snippets and shows monospace answer keycaps", () => {
  const question = {
    ...multipleChoiceQuestion,
    question:
      'What does this print?\n```js\nconsole.log("quiz")\n``` The operator `>>` shifts bits.',
    answers: [
      { text: "`console.log(2)`", isCorrect: true },
      { text: "throws an error", isCorrect: false },
    ],
  };

  renderQuiz([question]);

  expect(
    screen.getByText('console.log("quiz")', { selector: "pre code" }),
  ).toBeInTheDocument();
  expect(screen.getByText(">>", { selector: "code" })).toBeInTheDocument();
  expect(screen.getByText("console.log(2)", { selector: "code" })).toBeInTheDocument();
  expect(screen.getByText("A", { selector: ".option-key" })).toBeInTheDocument();
  expect(screen.getByText("B", { selector: ".option-key" })).toBeInTheDocument();
});

test("keeps true-false questions single-select and immediately scored", () => {
  renderQuiz([trueFalseQuestion]);

  expect(
    screen.queryByText("Select all correct answers, then check your choices."),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "True" }));

  expect(screen.getByTestId("quiz-score")).toHaveTextContent("5/5");
  expect(screen.getByRole("button", { name: "Correct: True" })).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Check answers" })).not.toBeInTheDocument();
});

test("allows multiple selections when the API marks one multiple-choice answer correct", () => {
  renderQuiz([multipleChoiceQuestion]);

  expect(
    screen.getByText("Select all correct answers, then check your choices."),
  ).toBeInTheDocument();
  const incorrectOption = screen.getByRole("button", { name: "cd" });
  const correctOption = screen.getByRole("button", { name: "ls" });
  fireEvent.click(incorrectOption);
  fireEvent.click(correctOption);

  expect(incorrectOption).toHaveAttribute("aria-pressed", "true");
  expect(correctOption).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(incorrectOption);
  expect(incorrectOption).toHaveAttribute("aria-pressed", "false");

  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));

  expect(screen.getByTestId("quiz-score")).toHaveTextContent("5/5");
  expect(screen.getByRole("button", { name: "Correct: ls" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "cd" })).toBeInTheDocument();
});

test("allows selecting and scoring all correct choices for multi-answer questions", () => {
  renderQuiz([multiAnswerQuestion]);

  expect(
    screen.getByText("Select all correct answers, then check your choices."),
  ).toBeInTheDocument();
  const stringOption = screen.getByRole("button", { name: "string" });
  const numberOption = screen.getByRole("button", { name: "number" });
  const checkAnswers = screen.getByRole("button", { name: "Check answers" });
  expect(checkAnswers).toBeDisabled();

  fireEvent.click(stringOption);
  fireEvent.click(numberOption);
  expect(stringOption).toHaveAttribute("aria-pressed", "true");
  expect(numberOption).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(checkAnswers);

  expect(
    screen.getByRole("button", { name: "Correct: string" }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Correct: number" }),
  ).toBeInTheDocument();
  expect(screen.getByTestId("quiz-score")).toHaveTextContent("5/5");
  expect(
    screen.getByText("Strings and numbers are primitive values."),
  ).toBeInTheDocument();
});

test("does not award points for an incomplete multi-answer selection", () => {
  renderQuiz([multiAnswerQuestion]);

  fireEvent.click(screen.getByRole("button", { name: "string" }));
  fireEvent.click(screen.getByRole("button", { name: "Check answers" }));

  expect(
    screen.getByRole("button", { name: "Correct: number" }),
  ).toBeInTheDocument();
  expect(screen.getByTestId("quiz-score")).toHaveTextContent("0/5");
});

test("accepts open-ended self-check responses without points and handles missing explanations", () => {
  renderQuiz(openEndedQuestions);

  fireEvent.change(screen.getByLabelText("Your response"), {
    target: { value: "A function that retains access to its outer scope." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Check my response" }));

  expect(
    screen.getByText("A closure retains access to its lexical scope."),
  ).toBeInTheDocument();
  expect(
    screen.getByText("This answer is for self-check only and does not affect your score."),
  ).toBeInTheDocument();
  expect(screen.getByTestId("quiz-score")).toHaveTextContent("0/0");

  fireEvent.click(screen.getByRole("button", { name: "Next question" }));
  expect(screen.getByLabelText("Your response")).toHaveValue("");
  fireEvent.change(screen.getByLabelText("Your response"), {
    target: { value: "An object representing an eventual result." },
  });
  fireEvent.click(screen.getByRole("button", { name: "Check my response" }));

  expect(
    screen.getByText(
      "QuizAPI did not provide an explanation or reference text for this question.",
    ),
  ).toBeInTheDocument();
  expect(screen.getByTestId("quiz-score")).toHaveTextContent("0/0");

  fireEvent.click(screen.getByRole("button", { name: "Finish quiz" }));
  expect(
    screen.getByText(/No automatically scored questions in this quiz/),
  ).toBeInTheDocument();
});