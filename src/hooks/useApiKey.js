function useApiKey() {
  return process.env.REACT_APP_QUIZAPI_KEY || "";
}

export { useApiKey };
