const allowedOrigins = new Set([
  "https://guilhem1492.github.io",
  "https://libriotheque.vercel.app",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

const allowedParameters = new Set(["ids", "languages", "page", "search"]);
const gutendexUrl = "https://gutendex.com/books/";

export default async function handler(req, res) {
  const origin = req.headers.origin;

  res.setHeader("Vary", "Origin");

  if (origin && !allowedOrigins.has(origin)) {
    return res.status(403).json({ error: "Origin not allowed" });
  }

  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, OPTIONS");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const requestUrl = new URL(req.url, `https://${req.headers.host}`);
  const params = requestUrl.searchParams;

  for (const key of params.keys()) {
    if (!allowedParameters.has(key) || params.getAll(key).length !== 1) {
      return res.status(400).json({ error: "Invalid query parameters" });
    }
  }

  const search = params.get("search");
  if (search !== null && (!search.trim() || search.length > 200)) {
    return res.status(400).json({ error: "Invalid search query" });
  }

  const ids = params.get("ids");
  if (ids !== null && !/^\d+(,\d+)*$/.test(ids)) {
    return res.status(400).json({ error: "Invalid book ids" });
  }

  const languages = params.get("languages");
  if (languages !== null && !/^[a-z]{2}(,[a-z]{2})*$/.test(languages)) {
    return res.status(400).json({ error: "Invalid languages" });
  }

  const page = params.get("page");
  if (
    page !== null &&
    (!/^\d+$/.test(page) || Number(page) < 1 || Number(page) > 100000)
  ) {
    return res.status(400).json({ error: "Invalid page" });
  }

  try {
    const upstreamUrl = new URL(gutendexUrl);
    upstreamUrl.search = params.toString();

    const upstreamResponse = await fetch(upstreamUrl);
    const body = await upstreamResponse.text();

    res.setHeader(
      "Content-Type",
      upstreamResponse.headers.get("content-type") || "application/json",
    );
    res.setHeader(
      "Cache-Control",
      upstreamResponse.ok
        ? "public, s-maxage=300, stale-while-revalidate=600"
        : "no-store",
    );

    return res.status(upstreamResponse.status).send(body);
  } catch (error) {
    console.error("Gutendex proxy request failed:", error);
    return res.status(502).json({ error: "Gutendex request failed" });
  }
}
