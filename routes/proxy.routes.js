import { Router } from "express";
import {
  addProxy,
  removeProxy,
  getAllProxies,
  checkProxy,
} from "../controllers/proxy.controller.js";

const router = Router();

/**
 * @route   POST /proxy
 * @desc    Add a new proxy route
 */
router.post("/", addProxy);

/**
 * @route   DELETE /proxy/:context
 * @desc    Remove a proxy route
 */
router.delete("/:context", removeProxy);

/**
 * @route   GET /proxy
 * @desc    Get all proxy routes
 */
router.get("/", getAllProxies);

/**
 * @route   GET /proxy/:context
 * @desc    Check if proxy exists
 */
router.get("/:context", checkProxy);

export default router;
