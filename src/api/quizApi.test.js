import {
  fetchQuizQuestions,
  fetchQuestions,
  fetchQuizzes,
  normalizeCategories,
  normalizeQuestions,
  normalizeQuizzes,
} from "./quizApi";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

describe("QuizAPI response normalization", () => {
  test("flattens categories nested under topics", () => {
    expect(
      normalizeCategories({
        success: true,
        data: [
          {
            id: "topic_programming",
            name: "Programming",
            categories: [
              { id: "cat_linux", name: "Linux", tags: ["linux", "shell"] },
              {
                id: "cat_javascript",
                name: "JavaScript",
                tags: ["javascript", "web"],
              },
            ],
          },
          { id: "topic_empty", name: "Empty", categories: [] },
        ],
      }),
    ).toEqual([
      { id: "cat_linux", name: "Linux", tags: ["linux", "shell"] },
      {
        id: "cat_javascript",
        name: "JavaScript",
        tags: ["javascript", "web"],
      },
    ]);
  });

  test("normalizes question fields and retains API metadata", () => {
    expect(
      normalizeQuestions({
        success: true,
        data: [
          {
            id: "question_1",
            text: "Which command lists files?",
            type: "MULTIPLE_CHOICE",
            difficulty: "EASY",
            explanation: "It displays directory contents.",
            category: "Linux",
            tags: ["linux", "basics"],
            quizId: "quiz_1",
            quizTitle: "Linux Basics",
            answers: [
              { id: "answer_1", text: "ls", isCorrect: true },
              { id: "answer_2", text: "cd", isCorrect: false },
            ],
          },
        ],
      }),
    ).toEqual([
      {
        id: "question_1",
        question: "Which command lists files?",
        type: "MULTIPLE_CHOICE",
        difficulty: "Easy",
        answers: [
          { text: "ls", isCorrect: true },
          { text: "cd", isCorrect: false },
        ],
        explanation: "It displays directory contents.",
        tags: ["linux", "basics"],
        category: "Linux",
        quizId: "quiz_1",
        quizTitle: "Linux Basics",
      },
    ]);
  });

  test("normalizes open-ended questions without exposing scored answers", () => {
    expect(
      normalizeQuestions({
        success: true,
        data: [
          {
            text: "Explain a closure.",
            type: "OPEN_ENDED",
            difficulty: "MEDIUM",
            explanation: "A closure retains access to its lexical scope.",
            answers: [{ text: "A reference answer", isCorrect: true }],
          },
        ],
      }),
    ).toEqual([
      {
        question: "Explain a closure.",
        type: "OPEN_ENDED",
        difficulty: "Medium",
        answers: [],
        explanation: "A closure retains access to its lexical scope.",
        tags: [],
        category: null,
      },
    ]);
  });

  test("preserves every correct option for multiple-answer questions", () => {
    expect(
      normalizeQuestions({
        success: true,
        data: [
          {
            text: "Which are JavaScript primitive types?",
            type: "MULTIPLE_CHOICE",
            difficulty: "EASY",
            answers: [
              { text: "string", isCorrect: true },
              { text: "number", isCorrect: true },
              { text: "array", isCorrect: false },
            ],
          },
          {
            text: "Choose true or false.",
            type: "TRUE_FALSE",
            difficulty: "EASY",
            answers: [
              { text: "True", isCorrect: true },
              { text: "False", isCorrect: true },
            ],
          },
        ],
      }),
    ).toEqual([
      {
        question: "Which are JavaScript primitive types?",
        type: "MULTIPLE_CHOICE",
        difficulty: "Easy",
        answers: [
          { text: "string", isCorrect: true },
          { text: "number", isCorrect: true },
          { text: "array", isCorrect: false },
        ],
        explanation: null,
        tags: [],
        category: null,
      },
    ]);
  });

  test("rejects malformed responses and returns an empty list for no supported results", () => {
    expect(() => normalizeQuestions({ success: false, data: [] })).toThrow();
    expect(() => normalizeCategories({ success: true, data: null })).toThrow();
    expect(
      normalizeQuestions({
        success: true,
        data: [
          {
            text: "An unsupported question",
            type: "VIDEO",
            difficulty: "MEDIUM",
            answers: [],
          },
        ],
      }),
    ).toEqual([]);
    expect(normalizeQuestions({ success: true, data: [] })).toEqual([]);
  });

  test("normalizes quiz metadata and ignores malformed quiz records", () => {
    expect(
      normalizeQuizzes({
        success: true,
        data: [
          {
            id: "quiz_1",
            title: "JavaScript Fundamentals",
            description: "Test JavaScript basics.",
            categoryName: "JavaScript",
            difficulty: "MEDIUM",
            tags: ["javascript", "web"],
            questionCount: 12,
          },
          { title: "Missing an id" },
        ],
      }),
    ).toEqual([
      {
        id: "quiz_1",
        title: "JavaScript Fundamentals",
        description: "Test JavaScript basics.",
        category: "JavaScript",
        difficulty: "Medium",
        tags: ["javascript", "web"],
        questionCount: 12,
      },
    ]);
  });

  test("sends filters with bearer authentication and keeps the key out of the URL", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          {
            text: "A sample question?",
            type: "TRUE_FALSE",
            difficulty: "HARD",
            answers: [
              { text: "True", isCorrect: true },
              { text: "False", isCorrect: false },
            ],
          },
        ],
      }),
    });

    await fetchQuestions({
      category: "Linux",
      difficulty: "hard",
      limit: 5,
      tags: ["shell", "commands"],
      types: ["TRUE_FALSE", "OPEN_ENDED"],
      apiKey: "test_api_key",
    });

    const [requestUrl, requestOptions] = global.fetch.mock.calls[0];
    const url = new URL(requestUrl);

    expect(url.pathname).toBe("/api/v1/questions");
    expect(url.searchParams.get("category")).toBe("Linux");
    expect(url.searchParams.get("difficulty")).toBe("HARD");
    expect(url.searchParams.get("limit")).toBe("5");
    expect(url.searchParams.get("random")).toBe("true");
    expect(url.searchParams.get("type")).toBe("TRUE_FALSE,OPEN_ENDED");
    expect(url.searchParams.get("tags")).toBe("shell,commands");
    expect(requestOptions.headers.Authorization).toBe("Bearer test_api_key");
    expect(requestOptions.headers["Accept-Language"]).toBe("en");
    expect(requestUrl).not.toContain("test_api_key");
  });

  test("returns only the selected question types if the API sends mixed results", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          {
            text: "Which command lists files?",
            type: "MULTIPLE_CHOICE",
            difficulty: "EASY",
            answers: [
              { text: "ls", isCorrect: true },
              { text: "cd", isCorrect: false },
            ],
          },
          {
            text: "The ls command lists files.",
            type: "TRUE_FALSE",
            difficulty: "EASY",
            answers: [
              { text: "True", isCorrect: true },
              { text: "False", isCorrect: false },
            ],
          },
        ],
      }),
    });

    const questions = await fetchQuestions({
      category: "Linux",
      difficulty: "any",
      limit: 5,
      types: ["MULTIPLE_CHOICE"],
      apiKey: "test_api_key",
    });

    expect(questions).toHaveLength(1);
    expect(questions[0].type).toBe("MULTIPLE_CHOICE");
  });

  test("requests a published quiz list with supported browse filters", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: [] }),
    });

    await fetchQuizzes({
      apiKey: "test_api_key",
      limit: 20,
      offset: 10,
      category: "JavaScript",
      difficulty: "hard",
      tags: ["javascript", "web"],
    });

    const [requestUrl, requestOptions] = global.fetch.mock.calls[0];
    const url = new URL(requestUrl);

    expect(url.pathname).toBe("/api/v1/quizzes");
    expect(url.searchParams.get("limit")).toBe("20");
    expect(url.searchParams.get("offset")).toBe("10");
    expect(url.searchParams.get("category")).toBe("JavaScript");
    expect(url.searchParams.get("difficulty")).toBe("HARD");
    expect(url.searchParams.get("tags")).toBe("javascript,web");
    expect(requestOptions.headers.Authorization).toBe("Bearer test_api_key");
  });

  test("requests all answers for the selected quiz and normalizes its questions", async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        data: [
          {
            quizId: "quiz_1",
            text: "What is JSX?",
            type: "OPEN_ENDED",
            difficulty: "EASY",
            answers: [],
          },
        ],
      }),
    });

    const questions = await fetchQuizQuestions({
      quizId: "quiz_1",
      apiKey: "test_api_key",
    });

    const [requestUrl, requestOptions] = global.fetch.mock.calls[0];
    const url = new URL(requestUrl);

    expect(url.pathname).toBe("/api/v1/questions");
    expect(url.searchParams.get("quiz_id")).toBe("quiz_1");
    expect(url.searchParams.get("include_answers")).toBe("true");
    expect(requestOptions.headers.Authorization).toBe("Bearer test_api_key");
    expect(questions[0]).toMatchObject({
      question: "What is JSX?",
      type: "OPEN_ENDED",
      quizId: "quiz_1",
      answers: [],
    });
  });
});