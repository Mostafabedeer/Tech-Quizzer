import { useState } from "react";

function OpenEndedAnswer({ dispatch, answer, hasExplanation }) {
  const [response, setResponse] = useState("");
  const hasAnswered = answer !== null;

  function handleSubmit(e) {
    e.preventDefault();
    dispatch({ type: "newTextAnswer", payload: response });
  }

  return (
    <form className='open-ended-answer' onSubmit={handleSubmit}>
      <label className='form-field'>
        <span>Your response</span>
        <textarea
          aria-label='Your response'
          value={response}
          onChange={(e) => setResponse(e.target.value)}
          disabled={hasAnswered}
          required
        />
      </label>
      {hasAnswered ? (
        <div className='open-ended-feedback'>
          <p className='response-summary'><strong>Your response</strong>{answer}</p>
          <p className='self-check-note'>This answer is for self-check only and does not affect your score.</p>
          {!hasExplanation && (
            <p className='empty-note'>
              QuizAPI did not provide an explanation or reference text for this
              question.
            </p>
          )}
        </div>
      ) : (
        <button
          className='btn btn-primary answer-submit'
          type='submit'
          disabled={!response.trim()}
        >
          Check my response
        </button>
      )}
    </form>
  );
}

export default OpenEndedAnswer;