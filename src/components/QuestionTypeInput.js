import { useState } from "react";
import { useQuiz } from "../contexts/QuizContext";

const QUESTION_TYPES = [
  { value: "MULTIPLE_CHOICE", label: "Multiple choice" },
  { value: "TRUE_FALSE", label: "True / false" },
  { value: "OPEN_ENDED", label: "Open-ended" },
];

function QuestionTypeInput() {
  const { dispatch, questionTypes: defaultTypes, mode, questions } = useQuiz();
  const availableTypes =
    mode === "browse"
      ? QUESTION_TYPES.filter(({ value }) =>
          questions.some((question) => question.type === value),
        )
      : QUESTION_TYPES;
  const [questionTypes, setQuestionTypes] = useState(() =>
    mode === "browse"
      ? availableTypes.map(({ value }) => value)
      : defaultTypes,
  );

  function handleTypeChange(type, isSelected) {
    setQuestionTypes((currentTypes) =>
      isSelected
        ? [...currentTypes, type]
        : currentTypes.filter((currentType) => currentType !== type),
    );
  }

  function handleContinue() {
    dispatch({ type: "addQuestionTypes", payload: questionTypes });
  }

  return (
    <div className='main__content setup-panel'>
      <div className='step-heading'>
        <p className='eyebrow'>
          {mode === "browse" ? "PUBLISHED QUIZ · 02" : "RANDOM PRACTICE · 03"}
        </p>
        <h2>Pick your question types</h2>
        <p>Choose one or more types for your quiz.</p>
      </div>
      <fieldset className='question-type-options'>
        <legend>Available question types</legend>
        {availableTypes.map(({ value, label }) => (
          <label
            className={`question-type-option ${questionTypes.includes(value) ? "is-selected" : ""}`}
            key={value}
          >
            <input
              type='checkbox'
              value={value}
              checked={questionTypes.includes(value)}
              onChange={(e) => handleTypeChange(value, e.target.checked)}
            />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      {questionTypes.length === 0 && (
        <p className='form-alert' role='alert'>
          <span aria-hidden='true'>⚠</span>
          <strong>Warning:</strong> Select at least one question type to continue.
        </p>
      )}
      <button
        className='btn btn-primary setup-next'
        onClick={handleContinue}
        disabled={questionTypes.length === 0}
      >
        <span>Continue</span>
      </button>
    </div>
  );
}

export default QuestionTypeInput;