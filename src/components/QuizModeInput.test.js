import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { QuizProvider, useQuiz } from "../contexts/QuizContext";
import QuizModeInput from "./QuizModeInput";

function QuizStatus() {
  const { mode, status } = useQuiz();
  return <output data-testid='quiz-status'>{mode}:{status}</output>;
}

test("routes the player to Random Practice or Browse Quizzes", () => {
  render(
    <QuizProvider>
      <QuizModeInput />
      <QuizStatus />
    </QuizProvider>,
  );

  fireEvent.click(screen.getByRole("button", { name: "Browse Quizzes" }));
  expect(screen.getByTestId("quiz-status")).toHaveTextContent(
    "browse:pendingForQuizBrowser",
  );
});