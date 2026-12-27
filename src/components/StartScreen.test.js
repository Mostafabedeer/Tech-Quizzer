import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import { fetchQuestions } from "../api/quizApi";
import { QuizProvider } from "../contexts/QuizContext";
import Error from "./Error";
import StartScreen from "./StartScreen";

jest.mock("../api/quizApi", () => ({
  fetchQuestions: jest.fn(),
}));

jest.mock("../hooks/useApiKey", () => ({
  useApiKey: () => "test_api_key",
}));

test("shows a clear message when filters return no questions", async () => {
  fetchQuestions.mockResolvedValue([]);

  render(
    <QuizProvider>
      <StartScreen />
      <Error />
    </QuizProvider>,
  );

  expect(
    await screen.findByText(
      "No questions matched your filters. Try changing the selected tags or question types.",
    ),
  ).toBeInTheDocument();
  expect(fetchQuestions).toHaveBeenCalledWith(
    expect.objectContaining({
      tags: [],
      types: ["MULTIPLE_CHOICE"],
    }),
  );
});