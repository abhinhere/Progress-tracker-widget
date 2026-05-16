import type { GitHubStats, LeetCodeStats } from "../store";

const DAY_MS = 24 * 60 * 60 * 1000;
const EMPTY_CONTRIBUTIONS = Array.from({ length: 52 }, () => 0);

type RequestOptions = {
  method?: "GET" | "POST";
  headers?: Record<string, string>;
  body?: Record<string, unknown>;
};

function isTauriRuntime() {
  return typeof window !== "undefined" && Boolean((window as Window & { __TAURI_IPC__?: unknown }).__TAURI_IPC__);
}

async function requestJson<T>(url: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";

  if (isTauriRuntime()) {
    try {
      const { fetch, Body, ResponseType } = await import("@tauri-apps/api/http");
      const response = await fetch<T>(url, {
        method,
        headers: options.headers,
        body: options.body ? Body.json(options.body) : undefined,
        responseType: ResponseType.JSON,
        timeout: 20,
      });

      if (!response.ok) {
        throw new Error(`Request failed with ${response.status}`);
      }

      return response.data;
    } catch {
      // Fall back to browser fetch in dev if the Tauri HTTP API is unavailable.
    }
  }

  const response = await fetch(url, {
    method,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    throw new Error(`Request failed with ${response.status}`);
  }

  return response.json() as Promise<T>;
}

function startOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function contributionStreak(contributions: number[]) {
  let cursor = contributions.length - 1;

  if (contributions[cursor] === 0 && cursor > 0) {
    cursor -= 1;
  }

  let streak = 0;
  while (cursor >= 0 && contributions[cursor] > 0) {
    streak += 1;
    cursor -= 1;
  }

  return streak;
}

type GitHubEvent = {
  type: string;
  created_at: string;
  payload?: {
    commits?: unknown[];
  };
};

export async function fetchGitHubStats(username: string): Promise<GitHubStats> {
  const cleanUsername = username.trim();
  if (!cleanUsername) {
    throw new Error("GitHub username is required");
  }

  const eventsUrl = (page: number) =>
    `https://api.github.com/users/${encodeURIComponent(cleanUsername)}/events/public?per_page=100&page=${page}`;
  const requestOptions = {
    headers: {
      Accept: "application/vnd.github+json",
    },
  };
  const firstPage = await requestJson<GitHubEvent[]>(eventsUrl(1), requestOptions);
  const extraPages = await Promise.all(
    [1, 2, 3].map((page) =>
      page === 1 ? Promise.resolve([]) : requestJson<GitHubEvent[]>(eventsUrl(page), requestOptions).catch(() => [])
    )
  );

  const events = [firstPage, ...extraPages].flat();
  const pushEvents = events.filter((event) => event.type === "PushEvent");
  const todayStart = startOfLocalDay(new Date());
  const weekStart = todayStart - 6 * DAY_MS;
  const monthStart = todayStart - 29 * DAY_MS;
  const contributions = [...EMPTY_CONTRIBUTIONS];

  let todayCommits = 0;
  let weekCommits = 0;
  let monthCommits = 0;
  let lastCommit: string | null = null;

  for (const event of pushEvents) {
    const createdAt = new Date(event.created_at);
    const createdTime = createdAt.getTime();
    const commitCount = event.payload?.commits?.length ?? 1;
    const dayStart = startOfLocalDay(createdAt);
    const dayOffset = Math.floor((todayStart - dayStart) / DAY_MS);

    if (!lastCommit || createdTime > new Date(lastCommit).getTime()) {
      lastCommit = event.created_at;
    }

    if (dayOffset >= 0 && dayOffset < contributions.length) {
      contributions[contributions.length - 1 - dayOffset] += commitCount;
    }

    if (dayStart === todayStart) {
      todayCommits += commitCount;
    }
    if (dayStart >= weekStart) {
      weekCommits += commitCount;
    }
    if (dayStart >= monthStart) {
      monthCommits += commitCount;
    }
  }

  return {
    username: cleanUsername,
    todayCommits,
    weekCommits,
    monthCommits,
    streak: contributionStreak(contributions),
    lastCommit,
    contributions,
  };
}

type LeetCodeDifficulty = "All" | "Easy" | "Medium" | "Hard";

type LeetCodeCount = {
  difficulty: LeetCodeDifficulty;
  count: number;
  submissions?: number;
};

type RecentAcSubmission = {
  title: string;
  timestamp: string;
};

type LeetCodeGraphQLResponse = {
  errors?: Array<{ message?: string }>;
  data?: {
    allQuestionsCount: LeetCodeCount[];
    matchedUser: null | {
      submitStats: {
        acSubmissionNum: LeetCodeCount[];
      };
      userCalendar?: {
        streak?: number;
      };
    };
    recentAcSubmissionList?: RecentAcSubmission[];
  };
};

type LeetCodeStatsApiResponse = {
  status?: string;
  message?: string;
  totalSolved?: number;
  totalQuestions?: number;
  easySolved?: number;
  totalEasy?: number;
  mediumSolved?: number;
  totalMedium?: number;
  hardSolved?: number;
  totalHard?: number;
};

function countByDifficulty(counts: LeetCodeCount[] | undefined, difficulty: LeetCodeDifficulty) {
  return counts?.find((item) => item.difficulty === difficulty)?.count ?? 0;
}

function todayAcceptedCount(submissions?: RecentAcSubmission[]) {
  const todayStart = startOfLocalDay(new Date());
  const solvedToday = new Set<string>();

  for (const submission of submissions ?? []) {
    const submittedAt = Number(submission.timestamp) * 1000;
    if (startOfLocalDay(new Date(submittedAt)) === todayStart) {
      solvedToday.add(submission.title);
    }
  }

  return solvedToday.size;
}

async function fetchLeetCodeFromGraphQL(username: string): Promise<LeetCodeStats> {
  const query = `
    query userProgress($username: String!) {
      allQuestionsCount {
        difficulty
        count
      }
      matchedUser(username: $username) {
        submitStats {
          acSubmissionNum {
            difficulty
            count
            submissions
          }
        }
        userCalendar {
          streak
        }
      }
      recentAcSubmissionList(username: $username, limit: 50) {
        title
        timestamp
      }
    }
  `;

  const response = await requestJson<LeetCodeGraphQLResponse>("https://leetcode.com/graphql", {
    method: "POST",
    headers: {
      Accept: "application/json",
      Referer: "https://leetcode.com",
    },
    body: {
      query,
      variables: { username },
    },
  });

  if (response.errors?.length) {
    throw new Error(response.errors[0].message ?? "LeetCode request failed");
  }

  const matchedUser = response.data?.matchedUser;
  if (!matchedUser) {
    throw new Error("LeetCode profile not found");
  }

  const solvedCounts = matchedUser.submitStats.acSubmissionNum;
  const totalCounts = response.data?.allQuestionsCount;
  const solved = countByDifficulty(solvedCounts, "All");

  return {
    solved,
    total: Math.max(countByDifficulty(totalCounts, "All"), solved),
    easy: countByDifficulty(solvedCounts, "Easy"),
    easyTotal: countByDifficulty(totalCounts, "Easy"),
    medium: countByDifficulty(solvedCounts, "Medium"),
    mediumTotal: countByDifficulty(totalCounts, "Medium"),
    hard: countByDifficulty(solvedCounts, "Hard"),
    hardTotal: countByDifficulty(totalCounts, "Hard"),
    todaySolved: todayAcceptedCount(response.data?.recentAcSubmissionList),
    streak: matchedUser.userCalendar?.streak ?? 0,
    lastSolved: response.data?.recentAcSubmissionList?.[0]
      ? new Date(Number(response.data.recentAcSubmissionList[0].timestamp) * 1000).toISOString()
      : null,
  };
}

async function fetchLeetCodeFromStatsApi(username: string): Promise<LeetCodeStats> {
  const response = await requestJson<LeetCodeStatsApiResponse>(
    `https://leetcode-stats-api.herokuapp.com/${encodeURIComponent(username)}`
  );

  if (response.status === "error") {
    throw new Error(response.message ?? "LeetCode profile not found");
  }

  const solved = response.totalSolved ?? 0;

  return {
    solved,
    total: Math.max(response.totalQuestions ?? 0, solved),
    easy: response.easySolved ?? 0,
    easyTotal: response.totalEasy ?? 0,
    medium: response.mediumSolved ?? 0,
    mediumTotal: response.totalMedium ?? 0,
    hard: response.hardSolved ?? 0,
    hardTotal: response.totalHard ?? 0,
    todaySolved: 0,
    streak: 0,
    lastSolved: null,
  };
}

export async function fetchLeetCodeStats(username: string): Promise<LeetCodeStats> {
  const cleanUsername = username.trim();
  if (!cleanUsername) {
    throw new Error("LeetCode username is required");
  }

  try {
    return await fetchLeetCodeFromGraphQL(cleanUsername);
  } catch {
    return fetchLeetCodeFromStatsApi(cleanUsername);
  }
}
