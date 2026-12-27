import { useState } from "react";
import { useQuiz } from "../contexts/QuizContext";

function LimitInput() {
  const { dispatch, mode, questions, selectedQuiz } = useQuiz();
  const [limit, setLimit] = useState(1);
  const maxLimit =
    mode === "browse" ? Math.min(30, questions.length) : 30;

  function handleAddLimit() {
    dispatch({ type: "ready", payload: limit });
  }

  return (
    <div className='main__content setup-panel'>
      <div className='step-heading'>
        <p className='eyebrow'>{mode === "browse" ? "PUBLISHED QUIZ · FINAL STEP" : "RANDOM PRACTICE · 04"}</p>
        <h2>How many questions?</h2>
        <p>Choose the length of your quiz. You can take your time on each one.</p>
      </div>
      {selectedQuiz && (
        <p className='selected-quiz-note'>From: {selectedQuiz.title}</p>
      )}
      <label className='form-field'>
        <span>Question count</span>
        <select value={limit} onChange={(e) => setLimit(e.target.value)}>
          {Array.from({ length: maxLimit }, (_, i) => i + 1).map((num) => (
            <option value={num} key={num}>
              {num}
            </option>
          ))}
        </select>
      </label>

      <button className='btn btn-primary setup-next' onClick={handleAddLimit}>
        <span>Continue</span>
      </button>
    </div>
  );
}

export default LimitInput;
