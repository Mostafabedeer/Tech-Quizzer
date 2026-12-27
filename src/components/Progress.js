import { useQuiz } from "../contexts/QuizContext";
import { useTotalPoints } from "../hooks/useTotalPoints";

function Progress() {
  const { questions, index, answer, points } = useQuiz();
  const totalPoints = useTotalPoints();

  const numQuestions = questions.length;

  return (
    <header className='progress' aria-label='Quiz progress'>
      <progress max={numQuestions} value={index + Number(answer !== null)} />
      <p>
        Question <strong>{index + 1}</strong> <span>of {numQuestions}</span>
      </p>
      {totalPoints > 0 ? (
        <p>
          <strong>{points}</strong> <span>of {totalPoints} points</span>
        </p>
      ) : (
        <p>No automatically scored questions</p>
      )}
    </header>
  );
}

export default Progress;
