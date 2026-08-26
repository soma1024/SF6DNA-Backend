import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { getCachedResults, setCachedResults } from "./cache.js";
import { extractYouTubeVideoId, getVideoInfo, searchYouTube } from "./youtube.js";

const app = express();
const allowedOrigin = process.env.ALLOWED_ORIGIN || "*";
app.use(cors({ origin: allowedOrigin }));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 30,
});
app.use("/api/", limiter);

app.get("/health", (_req, res) => res.json({ ok: true, service: "sf6dna-backend" }));

app.get("/api/videos/search", async (req, res) => {
  const query = (req.query.q || "").toString().trim();
  const maxResults = Math.min(Math.max(Number(req.query.max) || 6, 1), 10);

  if (!query) {
    return res.status(400).json({ error: "クエリパラメータ q が必要です" });
  }

  try {
    const cacheKey = `video_search:${query}:${maxResults}`;
    const cached = getCachedResults(cacheKey);
    if (cached) return res.json({ source: "cache", results: cached });

    const results = await searchYouTube(query, maxResults);
    setCachedResults(cacheKey, results);
    return res.json({ source: "youtube", results });
  } catch (err) {
    console.error("[videos/search] failed:", err.message);
    return res.status(502).json({ error: "動画の取得に失敗しました" });
  }
});

app.get("/api/videos/info", async (req, res) => {
  const videoUrl = (req.query.url || "").toString().trim();
  if (!videoUrl) {
    return res.status(400).json({ error: "クエリパラメータ url が必要です" });
  }

  const videoId = extractYouTubeVideoId(videoUrl);
  if (!videoId) {
    return res.status(400).json({ error: "YouTube動画URLとして解釈できませんでした" });
  }

  try {
    const cacheKey = `video_info:${videoId}`;
    const cached = getCachedResults(cacheKey);
    if (cached) return res.json({ source: "cache", ...cached });

    const info = await getVideoInfo(videoId);
    if (!info) {
      return res.status(404).json({ error: "動画が見つかりませんでした" });
    }

    setCachedResults(cacheKey, info);
    return res.json({ source: "youtube", ...info });
  } catch (err) {
    console.error("[videos/info] failed:", err.message);
    return res.status(502).json({ error: "動画情報の取得に失敗しました" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`SF6DNA backend listening on :${PORT}`);
});
