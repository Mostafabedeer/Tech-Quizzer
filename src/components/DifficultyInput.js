import { useState } from "react";
import { useQuiz } from "../contexts/QuizContext";

function DifficultyInput() {
  const { dispatch } = useQuiz();
  const [difficulty, setDifficulty] = useState("any");

  function handleAddDifficulty(e) {
    dispatch({ type: "addDifficulty", payload: difficulty });
  }

  return (
    <div className='main__content setup-panel'>
      <div className='step-heading'>
        <p className='eyebrow'>RANDOM PRACTICE · 02</p>
        <h2>Set your difficulty</h2>
        <p>Choose a challenge level or leave it open to everything.</p>
      </div>
      <label className='form-field'>
        <span>Difficulty</span>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(() => e.target.value)}
        >
          <option value='any'>any</option>
          <option value='easy'>easy</option>
          <option value='medium'>medium</option>
          <option value='hard'>hard</option>
          <option value='expert'>expert</option>
        </select>
      </label>
      <button className='btn btn-primary setup-next' onClick={handleAddDifficulty}>
        <span>Continue</span>
      </button>
    </div>
  );
}

export default DifficultyInput;
