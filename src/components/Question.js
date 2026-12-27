import { useQuiz } from "../contexts/QuizContext";
import Options from "./Options";
import OpenEndedAnswer from "./OpenEndedAnswer";
import FormattedText from "./FormattedText";

function Question() {
  const { questions, dispatch, answer, selectedAnswers, index } = useQuiz();
  const question = questions[index];
  const questionType = {
    MULTIPLE_CHOICE: "Multiple choice",
    TRUE_FALSE: "True / false",
    OPEN_ENDED: "Open-ended",
  }[question.type];
  const difficultyIcon = {
    Easy: "✓",
    Medium: "!",
    Hard: "▲",
  }[question.difficulty];

  return (
    <section className='question-card'>
      <div className='question-meta'>
        <span
          className={`difficulty ${
            question.difficulty === "Easy"
              ? "easy"
              : question.difficulty === "Medium"
              ? "medium"
              : "hard"
          }`}
        >
          <span className='difficulty__icon' aria-hidden='true'>
            {difficultyIcon}
          </span>
          {question.difficulty}
        </span>
        {question.type !== "MULTIPLE_CHOICE" && (
          <span className='question-type-badge'>{questionType}</span>
        )}
      </div>
      <div className='question-title' role='heading' aria-level='2'>
        <FormattedText text={question.question} allowBlocks />
      </div>
      {question.type === "OPEN_ENDED" ? (
        <OpenEndedAnswer
          key={index}
          dispatch={dispatch}
          answer={answer}
          hasExplanation={Boolean(question.explanation)}
        />
      ) : (
        <Options
          question={question}
          dispatch={dispatch}
          answer={answer}
          selectedAnswers={selectedAnswers}
        />
      )}
      {answer !== null && question.explanation && (
        <section className='question-explanation' aria-label='Explanation'>
          <h3>Why this is the answer</h3>
          <p>{question.explanation}</p>
        </section>
      )}
    </section>
  );
}

export default Question;
