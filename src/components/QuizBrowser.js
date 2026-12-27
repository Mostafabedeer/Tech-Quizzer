import { useEffect, useMemo, useState } from "react";
import { fetchQuizQuestions, fetchQuizzes } from "../api/quizApi";
import { useApiKey } from "../hooks/useApiKey";
import { useQuiz } from "../contexts/QuizContext";
import Loader from "./Loader";

function QuizBrowser() {
  const { dispatch } = useQuiz();
  const apiKey = useApiKey();
  const [quizzes, setQuizzes] = useState([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [loadingQuizId, setLoadingQuizId] = useState(null);

  useEffect(() => {
    let isCurrent = true;

    async function loadQuizzes() {
      try {
        const availableQuizzes = await fetchQuizzes({ apiKey });
        if (isCurrent) setQuizzes(availableQuizzes);
      } catch (error) {
        if (isCurrent) {
          dispatch({
            type: "dataFailed",
            payload: error.message || "Unable to load published quizzes.",
          });
        }
      } finally {
        if (isCurrent) setIsLoading(false);
      }
    }

    loadQuizzes();

    return () => {
      isCurrent = false;
    };
  }, [apiKey, dispatch]);

  const filteredQuizzes = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    if (!searchTerm) return quizzes;

    return quizzes.filter((quiz) =>
      [quiz.title, quiz.description, quiz.category, ...quiz.tags]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm),
    );
  }, [quizzes, search]);

  async function handleSelectQuiz(quiz) {
    setLoadingQuizId(quiz.id);
    try {
      const questions = await fetchQuizQuestions({
        quizId: quiz.id,
        apiKey,
      });
      setLoadingQuizId(null);
      dispatch({
        type: "quizSelected",
        payload: { quiz, questions },
      });
    } catch (error) {
      setLoadingQuizId(null);
      dispatch({
        type: "dataFailed",
        payload: error.message || "Unable to load questions for this quiz.",
      });
    }
  }

  if (isLoading) return <Loader />;

  return (
    <div className='main__content setup-panel quiz-browser'>
      <div className='quiz-browser__topline'>
        <div className='step-heading'>
          <p className='eyebrow'>QUIZ LIBRARY</p>
          <h2>Find your next quiz</h2>
          <p>Explore published quizzes and pick one to get started.</p>
        </div>
        <button
          className='btn btn-secondary quiz-browser__back'
          onClick={() => dispatch({ type: "backToMode" })}
        >
          <span>← Back</span>
        </button>
      </div>
      <label className='form-field search-field'>
        <span>Search quizzes</span>
        <input
          type='search'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label='Search published quizzes'
        />
      </label>
      {filteredQuizzes.length === 0 ? (
        <p className='empty-state'>
          {quizzes.length === 0
            ? "No published quizzes are available."
            : "No quizzes match your search."}
        </p>
      ) : (
        <ul className='quiz-list'>
          {filteredQuizzes.map((quiz) => (
            <li className='quiz-list__item' key={quiz.id}>
              <article className='quiz-card'>
                <div className='quiz-card__heading'>
                  <span className='quiz-card__icon' aria-hidden='true'>✦</span>
                  <div>
                    <h4>{quiz.title}</h4>
                    <p className='quiz-card__meta'>
                      {[quiz.category, quiz.difficulty].filter(Boolean).join(" · ") || "Published quiz"}
                    </p>
                  </div>
                </div>
                {quiz.description && <p>{quiz.description}</p>}
                <div className='quiz-card__footer'>
                  <div className='quiz-card__details'>
                    {quiz.questionCount !== null && <span>{quiz.questionCount} questions</span>}
                    {quiz.tags.length > 0 && (
                      <div className='quiz-card__tags' aria-label='Quiz tags'>
                        {quiz.tags.map((tag) => (
                          <span className='tag-pill' key={tag}>{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button
                    className='btn btn-primary quiz-card__button'
                    disabled={loadingQuizId !== null}
                    onClick={() => handleSelectQuiz(quiz)}
                  >
                    <span>
                      {loadingQuizId === quiz.id
                        ? "Loading questions..."
                        : "Choose quiz"}
                    </span>
                  </button>
                </div>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default QuizBrowser;
