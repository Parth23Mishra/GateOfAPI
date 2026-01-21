import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROXY_FILE_PATH = path.join(__dirname, "../config/proxy.json");

/* --------------------------------- Helpers -------------------------------- */

const readProxyFile = () => {
  if (!fs.existsSync(PROXY_FILE_PATH)) {
    return [];
  }
  const data = fs.readFileSync(PROXY_FILE_PATH, "utf-8");
  return JSON.parse(data || "[]");
};

const writeProxyFile = (data) => {
  fs.writeFileSync(PROXY_FILE_PATH, JSON.stringify(data, null, 2));
};

/* ------------------------------ Add New Proxy ------------------------------ */

const addProxy = asyncHandler(async (req, res) => {
  try {
    const {
      context,
      target,
      pathRewrite,
      methods = ["GET", "POST"],
      secure = false,
      changeOrigin = true,
    } = req.body;

    if (!context || !target) {
      throw new ApiError(400, "context and target are required");
    }

    
    const proxies = readProxyFile();

    const alreadyExists = proxies.find((p) => p.context === context);
    if (alreadyExists) {
      throw new ApiError(409, "Proxy route already exists");
    }

    const newProxy = {
      context,
      target,
      pathRewrite,
      methods,
      secure,
      changeOrigin,
    };

    proxies.push(newProxy);
    writeProxyFile(proxies);

   

    return res
      .status(201)
      .json(new ApiResponse(201, newProxy, "Proxy route added successfully"));
  } catch (error) {
    throw new ApiError(400, error.message);
  }
});

/* ----------------------------- Remove Proxy ----------------------------- */

const removeProxy = asyncHandler(async (req, res) => {
  try {
    const { context } = req.params;

    if (!context) {
      throw new ApiError(400, "context parameter is required");
    }

    
    const proxies = readProxyFile();
    const filtered = proxies.filter((p) => p.context !== context);

    if (proxies.length === filtered.length) {
      throw new ApiError(404, "Proxy route not found");
    }

    writeProxyFile(filtered);

    return res
      .status(200)
      .json(new ApiResponse(200, context, "Proxy route removed successfully"));
  } catch (error) {
    throw new ApiError(400, error.message);
  }
});

/* ----------------------------- Get All Proxies ----------------------------- */

const getAllProxies = asyncHandler(async (req, res) => {
  try {
    
    const proxies = readProxyFile();

    return res
      .status(200)
      .json(new ApiResponse(200, proxies, "Proxy routes fetched successfully"));
  } catch (error) {
    throw new ApiError(400, error.message);
  }
});

/* ----------------------------- Check Proxy Exists ----------------------------- */

const checkProxy = asyncHandler(async (req, res) => {
  const { context } = req.params;

  if (!context) {
    throw new ApiError(400, "context parameter is required");
  }

  const proxies = readProxyFile();
  const found = proxies.some((p) => p.context === context);

  return res.status(200).json(
    new ApiResponse(200, found, found ? "Proxy exists" : "Proxy not found")
  );
});

/* --------------------------------- Exports -------------------------------- */

export {
  addProxy,
  removeProxy,
  getAllProxies,
  checkProxy,
};
