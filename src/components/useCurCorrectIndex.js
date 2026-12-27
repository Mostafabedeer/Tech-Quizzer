function useCurCorrectIndex(answers) {
  return answers.findIndex((answer) => answer.isCorrect);
}

export default useCurCorrectIndex;
