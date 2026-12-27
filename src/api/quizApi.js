const API_BASE_URL = "https://quizapi.io/api/v1";

const DIFFICULTIES = {
  EASY: "Easy",
  MEDIUM: "Medium",
  HARD: "Hard",
  EXPERT: "Expert",
};

const QUESTION_TYPES = ["MULTIPLE_CHOICE", "TRUE_FALSE", "OPEN_ENDED"];

function requireApiKey(apiKey) {
  if (!apiKey) {
    throw new Error(
      "QuizAPI key is missing. Set REACT_APP_QUIZAPI_KEY before starting or building the app.",
    );
  }
}

function toList(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string" && value.trim()) {
    return value.split(",").map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

function createAuthHeaders(apiKey) {
  return {
    Authorization: `Bearer ${apiKey}`,
    "Accept-Language": "en",
  };
}

function getResponseData(payload, resource) {
  if (payload?.success !== true || !Array.isArray(payload.data)) {
    throw new Error(
      payload?.error || `QuizAPI returned an invalid ${resource} response.`,
    );
  }

  return payload.data;
}

async function readJsonResponse(response) {
  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      payload?.error ||
        `QuizAPI request failed with status ${response.status}.`,
    );
  }

  return payload;
}

export function normalizeCategories(payload) {
  const topics = getResponseData(payload, "categories");
  const categories = topics.flatMap((topic) =>
    Array.isArray(topic?.categories)
      ? topic.categories
          .filter(
            (category) =>
              typeof category?.id === "string" &&
              typeof category?.name === "string",
          )
          .map(({ id, name, tags }) => ({
            id,
            name,
            tags: Array.isArray(tags)
              ? tags.filter((tag) => typeof tag === "string" && tag.trim())
              : [],
          }))
      : [],
  );

  if (categories.length === 0) {
    throw new Error("QuizAPI did not return any categories.");
  }

  return categories;
}

export function normalizeQuestions(payload) {
  const questions = getResponseData(payload, "questions");
  const normalizedQuestions = questions
    .map((question) => {
      const type = question?.type;
      const difficulty = DIFFICULTIES[question?.difficulty];
      const sourceAnswers = Array.isArray(question?.answers)
        ? question.answers
        : [];
      const answers = sourceAnswers.filter(
        (answer) =>
          typeof answer?.text === "string" &&
          answer.text.trim() &&
          typeof answer.isCorrect === "boolean",
      );
      const correctAnswerCount = answers.filter(
        (answer) => answer.isCorrect,
      ).length;

      if (
        typeof question?.text !== "string" ||
        !question.text.trim() ||
        !difficulty ||
        !QUESTION_TYPES.includes(type) ||
        (type !== "OPEN_ENDED" &&
          (answers.length !== sourceAnswers.length ||
            answers.length < 2 ||
            correctAnswerCount === 0 ||
            (type === "TRUE_FALSE" &&
              (answers.length !== 2 || correctAnswerCount !== 1))))
      ) {
        return null;
      }

      return {
        ...(typeof question.id === "string" ? { id: question.id } : {}),
        question: question.text,
        type,
        difficulty,
        answers:
          type === "OPEN_ENDED"
            ? []
            : answers.map(({ text, isCorrect }) => ({ text, isCorrect })),
        explanation:
          typeof question.explanation === "string" && question.explanation.trim()
            ? question.explanation
            : null,
        tags: Array.isArray(question.tags)
          ? question.tags.filter((tag) => typeof tag === "string" && tag.trim())
          : [],
        category: typeof question.category === "string" ? question.category : null,
        ...(typeof question.quizId === "string"
          ? { quizId: question.quizId }
          : {}),
        ...(typeof question.quizTitle === "string"
          ? { quizTitle: question.quizTitle }
          : {}),
      };
    })
    .filter(Boolean);

  return normalizedQuestions;
}

export function normalizeQuizzes(payload) {
  const quizzes = getResponseData(payload, "quizzes");

  return quizzes
    .filter(
      (quiz) =>
        typeof quiz?.id === "string" &&
        typeof quiz?.title === "string" &&
        quiz.title.trim(),
    )
    .map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      description: typeof quiz.description === "string" ? quiz.description : "",
      category:
        typeof quiz.categoryName === "string"
          ? quiz.categoryName
          : typeof quiz.category === "string"
            ? quiz.category
            : "",
      difficulty: DIFFICULTIES[quiz.difficulty] || "",
      tags: Array.isArray(quiz.tags)
        ? quiz.tags.filter((tag) => typeof tag === "string" && tag.trim())
        : [],
      questionCount:
        Number.isFinite(quiz.questionCount) && quiz.questionCount >= 0
          ? quiz.questionCount
          : null,
    }));
}

export async function fetchCategories() {
  const response = await fetch(`${API_BASE_URL}/categories`);
  return normalizeCategories(await readJsonResponse(response));
}

export async function fetchQuestions({
  category,
  difficulty,
  limit,
  tags = [],
  types = ["MULTIPLE_CHOICE", "TRUE_FALSE"],
  apiKey,
}) {
  requireApiKey(apiKey);

  const selectedTypes = toList(types);
  if (selectedTypes.length === 0) {
    throw new Error("Select at least one question type.");
  }

  const params = new URLSearchParams({
    category,
    limit: String(limit),
    random: "true",
    type: selectedTypes.join(","),
  });

  const selectedTags = toList(tags);
  if (selectedTags.length > 0) {
    params.set("tags", selectedTags.join(","));
  }

  if (difficulty !== "any") {
    params.set("difficulty", difficulty.toUpperCase());
  }

  const response = await fetch(`${API_BASE_URL}/questions?${params}`, {
    headers: createAuthHeaders(apiKey),
  });

  const payload = await readJsonResponse(response);

  if (process.env.NODE_ENV === "development") {
    console.log("QuizAPI questions:", payload?.data);
  }

  return normalizeQuestions(payload).filter((question) =>
    selectedTypes.includes(question.type),
  );
}

export async function fetchQuizzes({
  apiKey,
  limit = 50,
  offset = 0,
  category,
  difficulty,
  tags = [],
  topic,
}) {
  requireApiKey(apiKey);

  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  if (category) params.set("category", category);
  if (difficulty && difficulty !== "any") {
    params.set("difficulty", difficulty.toUpperCase());
  }
  if (topic) params.set("topic", topic);
  const selectedTags = toList(tags);
  if (selectedTags.length > 0) params.set("tags", selectedTags.join(","));

  const response = await fetch(`${API_BASE_URL}/quizzes?${params}`, {
    headers: createAuthHeaders(apiKey),
  });

  return normalizeQuizzes(await readJsonResponse(response));
}

export async function fetchQuizQuestions({ quizId, apiKey }) {
  requireApiKey(apiKey);
  if (!quizId) throw new Error("Choose a quiz before loading its questions.");

  const params = new URLSearchParams({
    quiz_id: quizId,
    include_answers: "true",
  });
  const response = await fetch(`${API_BASE_URL}/questions?${params}`, {
    headers: createAuthHeaders(apiKey),
  });

  return normalizeQuestions(await readJsonResponse(response));
}
