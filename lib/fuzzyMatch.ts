import { SITE_ROUTES, type SiteRoute } from "./routes";

export interface RouteSuggestion {
  route: SiteRoute;
  score: number;
  matchedTerm: string;
}

/**
 * Compute standard Levenshtein edit distance between two lowercase strings.
 */
export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

function similarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length);
  if (maxLen === 0) return 1;
  return 1 - levenshtein(a, b) / maxLen;
}

function tokenizePath(rawPath: string): string[] {
  const clean = rawPath
    .split("?")[0]
    .split("#")[0]
    .toLowerCase()
    .replace(/^\/+|\/+$/g, "");
  if (!clean) return [];
  return clean
    .split(/[/\-_.\s]+/)
    .map((token) => token.trim())
    .filter((token) => token.length >= 2);
}

/**
 * Matches a broken URL path against canonical Clover Lane routes using
 * Levenshtein edit distance and token matching.
 * Returns null if nothing reaches a meaningful similarity threshold.
 */
export function guessIntendedRoute(brokenPath: string): RouteSuggestion | null {
  const tokens = tokenizePath(brokenPath);
  if (tokens.length === 0) {
    return null;
  }

  const joined = tokens.join("");
  let best: RouteSuggestion | null = null;

  for (const route of SITE_ROUTES) {
    const slug = route.path === "/" ? "home" : route.path.slice(1);
    const candidates = [slug, ...route.keywords];

    let routeBestScore = 0;
    let routeBestTerm = slug;

    for (const candidate of candidates) {
      // Compare full joined slug first
      const fullScore = similarity(joined, candidate);
      if (fullScore > routeBestScore) {
        routeBestScore = fullScore;
        routeBestTerm = candidate;
      }

      // Compare each token in the broken path
      for (const token of tokens) {
        let tokenScore = similarity(token, candidate);
        if (candidate.startsWith(token) || token.startsWith(candidate)) {
          tokenScore = Math.max(tokenScore, 0.78);
        }
        // Boost exact route slug proximity
        if (candidate === slug && tokenScore >= 0.55) {
          tokenScore = Math.min(1, tokenScore + 0.08);
        }
        if (tokenScore > routeBestScore) {
          routeBestScore = tokenScore;
          routeBestTerm = candidate;
        }
      }
    }

    if (routeBestScore >= 0.56 && (!best || routeBestScore > best.score)) {
      best = {
        route,
        score: Number(routeBestScore.toFixed(2)),
        matchedTerm: routeBestTerm,
      };
    }
  }

  return best;
}

/**
 * Filter canonical routes by free-text search query.
 */
export function searchRoutes(query: string): SiteRoute[] {
  const q = query.trim().toLowerCase().replace(/^\/+/, "");
  if (!q) return SITE_ROUTES;

  return SITE_ROUTES.filter((route) => {
    const slug = route.path.toLowerCase();
    const titles = Object.values(route.title).join(" ").toLowerCase();
    const subtitles = Object.values(route.subtitle).join(" ").toLowerCase();
    const keywords = route.keywords.join(" ").toLowerCase();
    const code = route.code.toLowerCase();
    return (
      slug.includes(q) ||
      titles.includes(q) ||
      subtitles.includes(q) ||
      keywords.includes(q) ||
      code.includes(q)
    );
  });
}
