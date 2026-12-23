import express from "express";
import fs from "fs";
import path from "path";
import { createServer as createViteServer } from "vite";
import { CATEGORIES, PRODUCTS } from "./src/data/products";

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

function buildKnownRouteFileMap(distPath: string): Map<string, string> {
  const map = new Map<string, string>();
  map.set("/", path.join(distPath, "index.html"));
  map.set("/cart", path.join(distPath, "cart", "index.html"));
  map.set("/checkout", path.join(distPath, "checkout", "index.html"));
  for (const cat of CATEGORIES) {
    map.set(`/category/${cat.slug}`, path.join(distPath, "category", cat.slug, "index.html"));
  }
  for (const prod of PRODUCTS) {
    if (prod.status !== "hidden") {
      map.set(`/product/${prod.slug}`, path.join(distPath, "product", prod.slug, "index.html"));
    }
  }
  return map;
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    const routeMap = buildKnownRouteFileMap(distPath);
    const notFoundFile = path.join(distPath, "404.html");
    const fallbackIndex = path.join(distPath, "index.html");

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
        redirect: false,
        maxAge: "1d",
      })
    );
    app.get("*", (req, res) => {
      const normalized = req.path !== "/" ? req.path.replace(/\/+$/, "") : "/";
      const matched = routeMap.get(normalized);
      res.setHeader("Cache-Control", "no-cache");
      if (matched && fs.existsSync(matched)) {
        res.status(200).sendFile(matched);
      } else {
        res
          .status(404)
          .sendFile(fs.existsSync(notFoundFile) ? notFoundFile : fallbackIndex);
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
