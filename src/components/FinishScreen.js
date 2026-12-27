import { useQuiz } from "../contexts/QuizContext";
import { useTotalPoints } from "../hooks/useTotalPoints";

function FinishScreen() {
  const { points, highScore, dispatch } = useQuiz();
  const totalPoints = useTotalPoints();
  const scorePercentage = totalPoints > 0 ? (points / totalPoints) * 100 : null;

  let emoji;
  if (scorePercentage === 100)
    emoji = <img src='excellent.webp' alt='excellent emoji' loading='lazy' />;
  if (scorePercentage >= 80 && scorePercentage < 100)
    emoji = <img src='verygood.webp' alt='very good emoji' loading='lazy' />;
  if (scorePercentage >= 70 && scorePercentage < 80)
    emoji = <img src='good.webp' alt='good emoji' loading='lazy' />;
  if (scorePercentage >= 50 && scorePercentage < 70)
    emoji = <img src='bad.webp' alt='bad emoji' loading='lazy' />;
  if (scorePercentage > 0 && scorePercentage < 50)
    emoji = <img src='dizy.webp' alt='very bad emoji' loading='lazy' />;
  if (totalPoints > 0 && points === 0)
    emoji = <img src='cry.webp' alt='sad emoji' loading='lazy' />;

  return (
    <div className='main__content finish-screen'>
      <div className='step-heading'>
        <p className='eyebrow'>SESSION COMPLETE</p>
        <h2>Nice work showing up.</h2>
      </div>
      {totalPoints > 0 ? (
        <div className='result_container'>
          <span className='emoji'>{emoji}</span> You scored {points} out of{" "}
          {totalPoints} ({Math.ceil(scorePercentage)}%)
        </div>
      ) : (
        <div className='result_container'>
          No automatically scored questions in this quiz. Your typed responses
          were for self-check only.
        </div>
      )}
      <p className='highscore'>
        Session high score <span className='score_number'>{highScore}</span>
      </p>
      <button
        className='btn btn-primary btn-restart'
        onClick={() => dispatch({ type: "restart" })}
      >
        Restart quiz
      </button>
    </div>
  );
}

export default FinishScreen;
