import FormattedText from "./FormattedText";

function Options({ question, dispatch, answer, selectedAnswers }) {
  const hasAnswered = answer !== null;
  const { answers } = question;
  const isMultiSelect = question.type === "MULTIPLE_CHOICE";
  const currentSelection =
    hasAnswered && Array.isArray(answer) ? answer : selectedAnswers;

  return (
    <div className='answer-options'>
      {isMultiSelect && !hasAnswered && (
        <p className='multi-answer-instruction'>
          Select all correct answers, then check your choices.
        </p>
      )}
      <ul className='options'>
        {answers.map((option, index) => {
          const isSelected = isMultiSelect
            ? currentSelection.includes(index)
            : answer === index;
          const stateClass = hasAnswered
            ? option.isCorrect
              ? "correct"
              : isSelected || !isMultiSelect
              ? "wrong"
              : ""
            : "";
          const status = hasAnswered
            ? option.isCorrect
              ? "Correct"
              : stateClass === "wrong"
              ? "Incorrect"
              : ""
            : "";

          return (
            <li key={`${option.text}-${index}`}>
              <button
                disabled={hasAnswered}
                aria-pressed={isMultiSelect ? isSelected : undefined}
                aria-label={status ? `${status}: ${option.text}` : undefined}
                className={`btn btn-option btn-shine ${
                  isSelected ? "answer" : ""
                } ${stateClass}`}
                onClick={() => {
                  dispatch({
                    type: isMultiSelect ? "toggleAnswer" : "newAnswer",
                    payload: index,
                  });
                }}
              >
                <span className='option-key' aria-hidden='true'>
                  {String.fromCharCode(65 + index)}
                </span>
                <span className='option-text'>
                  <FormattedText text={option.text} />
                </span>
                {status && (
                  <span className={`option-status option-status--${status.toLowerCase()}`} aria-hidden='true'>
                    <span>{status === "Correct" ? "✓" : "×"}</span>
                    {status}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
      {isMultiSelect && !hasAnswered && (
        <button
          className='btn btn-primary btn-ui multi-answer-submit'
          disabled={selectedAnswers.length === 0}
          onClick={() => dispatch({ type: "submitMultipleAnswer" })}
        >
          Check answers
        </button>
      )}
    </div>
  );
}

export default Options;
