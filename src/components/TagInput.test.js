import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { QuizProvider, useQuiz } from "../contexts/QuizContext";
import TagInput from "./TagInput";

const originalFetch = global.fetch;

function QuizState() {
  const { tag, tags } = useQuiz();
  return <output data-testid='quiz-state'>{tag}:{tags.join(",")}</output>;
}

afterEach(() => {
  global.fetch = originalFetch;
});

test("offers category tags and stores only tags selected for that category", async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      success: true,
      data: [
        {
          categories: [
            { id: "javascript", name: "JavaScript", tags: ["javascript", "web"] },
            { id: "linux", name: "Linux", tags: ["linux", "shell"] },
          ],
        },
      ],
    }),
  });

  render(
    <QuizProvider>
      <TagInput />
      <QuizState />
    </QuizProvider>,
  );

  const categorySelect = await screen.findByRole("combobox");
  fireEvent.change(categorySelect, {
    target: { value: "JavaScript" },
  });
  fireEvent.click(await screen.findByLabelText("javascript"));
  fireEvent.change(categorySelect, {
    target: { value: "Linux" },
  });
  fireEvent.click(screen.getByLabelText("shell"));
  fireEvent.click(screen.getByRole("button", { name: "Continue" }));

  expect(screen.getByTestId("quiz-state")).toHaveTextContent("Linux:shell");
});