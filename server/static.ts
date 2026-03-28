import express, { type Express } from "express";
import fs from "fs";
import path from "path";

const CACHE_ONE_YEAR = 31536000; // 1 year in seconds
const CACHE_ONE_WEEK = 604800;   // 1 week in seconds

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  // Serve static assets with long cache for hashed filenames (1 year)
  app.use("/assets", express.static(path.join(distPath, "assets"), {
    maxAge: CACHE_ONE_YEAR,
    immutable: true,
    setHeaders: (res) => {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    },
  }));

  app.use(express.static(distPath, {
    maxAge: process.env.NODE_ENV === "production" ? CACHE_ONE_WEEK : 0,
  }));

  // fall through to index.html if the file doesn't exist
  app.use("*", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
