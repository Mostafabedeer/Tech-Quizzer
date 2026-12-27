import { useQuiz } from "../contexts/QuizContext";

function Error() {
  const { error } = useQuiz();
  return (
    <section className='error-panel' role='alert'>
      <span className='error-panel__icon' aria-hidden='true'>!</span>
      <div>
        <p className='eyebrow'>Error: quiz couldn’t load</p>
        <h2>We couldn’t load this quiz.</h2>
        <p>{error}</p>
      </div>
    </section>
  );
}

export default Error;
