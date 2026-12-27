import { useEffect, useState } from "react";
import Loader from "./Loader";
import { useQuiz } from "../contexts/QuizContext";
import { useApiKey } from "../hooks/useApiKey";
import { fetchQuestions as requestQuestions } from "../api/quizApi";

function StartScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const {
    limit,
    difficulty,
    tag,
    tags,
    questionTypes,
    mode,
    dispatch,
  } = useQuiz();
  const API_KEY = useApiKey();

  useEffect(
    function () {
      let isCurrent = true;

      async function fetchQuestions() {
        if (mode === "browse") {
          setIsLoading(false);
          return;
        }

        try {
          setIsLoading(true);
          const data = await requestQuestions({
            category: tag,
            difficulty,
            limit,
            tags,
            types: questionTypes,
            apiKey: API_KEY,
          });
          if (isCurrent) {
            dispatch({
              type: "dataReceived",
              payload: data,
            });
          }
        } catch (err) {
          if (isCurrent) {
            dispatch({
              type: "dataFailed",
              payload: err.message || "An error occurred while fetching questions.",
            });
          }
        } finally {
          if (isCurrent) setIsLoading(false);
        }
      }

      fetchQuestions();

      return () => {
        isCurrent = false;
      };
    },
    [dispatch, limit, difficulty, tag, tags, questionTypes, mode, API_KEY]
  );

  if (isLoading) return <Loader />;
  return (
    <div className='start-screen'>
      <div className='step-heading'>
        <p className='eyebrow'>YOUR QUIZ IS READY</p>
        <h2>Ready to begin?</h2>
        <p>Take a breath, trust what you know, and enjoy the challenge.</p>
      </div>
      <button className='btn btn-primary start-button' onClick={() => dispatch({ type: "active" })}>
        Start quiz <span aria-hidden='true'>→</span>
      </button>
    </div>
  );
}

export default StartScreen;
