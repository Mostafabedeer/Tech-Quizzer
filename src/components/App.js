import Header from "./Header";
import Main from "./Main";
import Error from "./Error";
import Question from "./Question";
import NextBtn from "./NextBtn";
import Progress from "./Progress";
import FinishScreen from "./FinishScreen";
import Timer from "./Timer";
import Footer from "./Footer";
import QuizModeInput from "./QuizModeInput";
import QuizBrowser from "./QuizBrowser";
import TagInput from "./TagInput";
import DifficultyInput from "./DifficultyInput";
import QuestionTypeInput from "./QuestionTypeInput";
import LimitInput from "./LimitInput";
import StartScreen from "./StartScreen";
import { useQuiz } from "../contexts/QuizContext";

export default function App() {
  const { status } = useQuiz();

  return (
    <div className='app'>
      <Header />
      <Main>
        {status === "pendingForMode" && <QuizModeInput />}
        {status === "pendingForTag" && <TagInput />}
        {status === "pendingForDifficulty" && <DifficultyInput />}
        {status === "pendingForQuizBrowser" && <QuizBrowser />}
        {status === "pendingForQuestionTypes" && <QuestionTypeInput />}
        {status === "pendingForLimit" && <LimitInput />}
        {status === "ready" && <StartScreen />}
        {status === "error" && <Error />}

        {status === "active" && (
          <>
            <Progress />
            <Question />
            <Footer>
              <Timer />
              <NextBtn />
            </Footer>
          </>
        )}
        {status === "finished" && <FinishScreen />}
      </Main>
    </div>
  );
}
