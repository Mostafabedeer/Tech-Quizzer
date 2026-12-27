import { useQuiz } from "../contexts/QuizContext";

function QuizModeInput() {
  const { dispatch } = useQuiz();

  return (
    <div className='main__content setup-panel mode-panel'>
      <div className='step-heading'>
        <p className='eyebrow'>YOUR NEXT CHALLENGE</p>
        <h2>How would you like to play?</h2>
        <p>Build a quick practice round or explore a published quiz.</p>
      </div>
      <div className='mode-options'>
        <button
          className='mode-card'
          aria-label='Random Practice'
          onClick={() => dispatch({ type: "selectMode", payload: "random" })}
        >
          <span className='mode-card__icon' aria-hidden='true'>↻</span>
          <span className='mode-card__body'>
            <strong>Random Practice</strong>
            <span>Choose a category, difficulty, and question mix.</span>
          </span>
          <span className='mode-card__arrow' aria-hidden='true'>→</span>
        </button>
        <button
          className='mode-card'
          aria-label='Browse Quizzes'
          onClick={() => dispatch({ type: "selectMode", payload: "browse" })}
        >
          <span className='mode-card__icon mode-card__icon--browse' aria-hidden='true'>▤</span>
          <span className='mode-card__body'>
            <strong>Browse Quizzes</strong>
            <span>Find a published quiz and jump right in.</span>
          </span>
          <span className='mode-card__arrow' aria-hidden='true'>→</span>
        </button>
      </div>
    </div>
  );
}

export default QuizModeInput;