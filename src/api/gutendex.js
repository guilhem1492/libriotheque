const directApiUrl = "https://gutendex.com/books/";
const githubPagesProxyUrl =
  "https://libriotheque.vercel.app/api/gutendex";

function getApiUrl() {
  if (import.meta.env.DEV) {
    return directApiUrl;
  }

  if (window.location.hostname === "guilhem1492.github.io") {
    return githubPagesProxyUrl;
  }

  return "/api/gutendex";
}

export function createGutendexUrl(params) {
  const url = new URL(getApiUrl(), window.location.origin);
  url.search = new URLSearchParams(params).toString();
  return url;
}

export function getNextGutendexUrl(next) {
  const upstreamUrl = new URL(next);

  if (
    upstreamUrl.origin !== "https://gutendex.com" ||
    upstreamUrl.pathname !== "/books/"
  ) {
    throw new Error("Invalid next page URL from Gutendex");
  }

  return createGutendexUrl(upstreamUrl.searchParams);
}
