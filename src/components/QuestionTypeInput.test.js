import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { QuizProvider, useQuiz } from "../contexts/QuizContext";
import QuestionTypeInput from "./QuestionTypeInput";

function QuizState() {
  const { questionTypes, status } = useQuiz();
  return (
    <output data-testid='quiz-state'>
      {status}:{questionTypes.join(",")}
    </output>
  );
}

describe("QuestionTypeInput", () => {
  test("allows selecting several question types and stores them", () => {
    render(
      <QuizProvider>
        <QuestionTypeInput />
        <QuizState />
      </QuizProvider>,
    );

    expect(screen.getByLabelText("Multiple choice")).toBeChecked();
    expect(screen.getByLabelText("True / false")).not.toBeChecked();
    fireEvent.click(screen.getByLabelText("Open-ended"));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(screen.getByTestId("quiz-state")).toHaveTextContent(
      "pendingForLimit:MULTIPLE_CHOICE,OPEN_ENDED",
    );
  });

  test("requires at least one selected question type", () => {
    render(
      <QuizProvider>
        <QuestionTypeInput />
      </QuizProvider>,
    );

    fireEvent.click(screen.getByLabelText("Multiple choice"));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Select at least one question type",
    );
    expect(screen.getByRole("button", { name: "Continue" })).toBeDisabled();
  });
});