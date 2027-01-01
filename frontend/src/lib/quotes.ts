export interface Quote {
  text: string;
  author: string;
}

interface DummyJsonQuote {
  id: number;
  quote: string;
  author: string;
}

interface DummyJsonQuotesResponse {
  quotes: DummyJsonQuote[];
}

const TOPIC_KEYWORDS = [
  "consisten",
  "study",
  "learn",
  "knowledge",
  "habit",
  "discipline",
  "practice",
  "persist",
  "persever",
  "effort",
  "focus",
  "progress",
  "daily",
  "routine",
  "repeat",
  "educat",
  "read",
  "book",
  "mind",
  "patience",
  "work hard",
  "hard work",
  "step",
  "begin",
  "start",
  "master",
  "skill",
  "grow",
  "improve",
  "dedicat",
  "commit",
  "goal",
  "achieve",
  "determin",
  "curios",
  "wisdom",
];

function matchesTopic(quoteText: string): boolean {
  const lower = quoteText.toLowerCase();
  return TOPIC_KEYWORDS.some((keyword) => lower.includes(keyword));
}

/**
 * Fetches quotes from DummyJSON (no API key, CORS-friendly), filters them to
 * consistency, studying, learning, habits, and effort, and returns a random match.
 */
export async function fetchRandomQuote(
  signal?: AbortSignal,
): Promise<Quote | null> {
  const response = await fetch("https://dummyjson.com/quotes?limit=200", {
    signal,
  });

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as Partial<DummyJsonQuotesResponse>;
  if (!Array.isArray(data.quotes)) {
    return null;
  }

  const relevant = data.quotes.filter(
    (q) =>
      typeof q.quote === "string" &&
      q.quote.trim().length > 0 &&
      q.quote.trim().length <= 160 &&
      matchesTopic(q.quote),
  );

  if (relevant.length === 0) {
    return null;
  }

  const picked = relevant[Math.floor(Math.random() * relevant.length)];
  if (!picked) {
    return null;
  }

  return {
    text: picked.quote.trim(),
    author: typeof picked.author === "string" ? picked.author.trim() : "",
  };
}
