import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// Minimal static/preview server for local development and AI Studio preview.
// No authentication, database, or secret-bearing API routes exist here (D1 = none).
const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.disable("x-powered-by");

app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});

// Explicitly return 404 JSON for any unknown /api/* path instead of serving index.html
app.all("/api/*", (_req, res) => {
  res.status(404).json({ error: "Not found" });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(
      "/assets",
      express.static(path.join(distPath, "assets"), {
        immutable: true,
        maxAge: "1y",
      })
    );
    app.use(
      express.static(distPath, {
        index: false,
        maxAge: "1d",
      })
    );
    app.get("*", (_req, res) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
