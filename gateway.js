import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import proxyRoutes from "./routes/proxy.routes.js";

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const app = express();
app.use(express.json());

/* ------------------------- Admin / Proxy Mgmt APIs ------------------------- */
app.use("/proxy", proxyRoutes);

/* ----------------------------- Health / Root ----------------------------- */
app.get("/", (req, res) => {
  res.json({ Health: "OK" });
});

/* ----------------------------- Path Setup ----------------------------- */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROXY_FILE_PATH = path.join(__dirname, "./config/proxy.json");

/* ------------------------- Dynamic Proxy Middleware ------------------------- */

app.use(async (req, res, next) => {
  try {
    // Load latest proxy.json on every request
    if (!fs.existsSync(PROXY_FILE_PATH)) return next();

    const data = fs.readFileSync(PROXY_FILE_PATH, "utf-8");
    const routes = JSON.parse(data || "[]");

    // Find first matching route
    const matched = routes.find((route) => req.path.startsWith(route.context));

    if (!matched) return next(); // no match, go to next middleware

    const { context, target, pathRewrite, methods = ["GET", "POST"], secure = false, changeOrigin = true } = matched;

    // Check method
    if (!methods.includes(req.method)) return res.status(405).send("Method Not Allowed");

    // Create and call proxy
    const proxy = createProxyMiddleware({
      target,
      changeOrigin,
      secure,
      pathRewrite,
    });

    return proxy(req, res, next);

  } catch (error) {
    console.error("Proxy error:", error);
    return res.status(500).send("Proxy Error");
  }
});

/* ------------------------------- Start Server ------------------------------- */

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🚀 Gateway server running on port ${PORT}`);
});
