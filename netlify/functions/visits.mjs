
import { getStore } from "@netlify/blobs";

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget/i;

export default async (req) => {
  try {
    const store = getStore("visits");

    // O‘zbekiston vaqti (UTC+5)
    const now = new Date(Date.now() + 5 * 60 * 60 * 1000);
    const month = now.toISOString().slice(0, 7);
    const key = `visits-${month}`;

    if (req.method !== "GET" && req.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405 }
      );
    }

    let count = Number(await store.get(key)) || 0;

    if (
      req.method === "POST" &&
      !BOT.test(req.headers.get("user-agent") || "")
    ) {
      count += 1;
      await store.set(key, String(count));
    }

    return Response.json(
      { count, month },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Visits error:", error);

    return Response.json(
      { error: "Counter unavailable" },
      { status: 500 }
    );
  }
};

export const config = {
  path: "/api/visits"
};
