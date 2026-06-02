import { Router } from "express";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

const router = Router();
const DATA_DIR = join(__dirname, "../data");
const OVERRIDES_FILE = join(DATA_DIR, "password_overrides.json");

function loadOverrides(): Record<string, string> {
  try {
    if (!existsSync(OVERRIDES_FILE)) return {};
    return JSON.parse(readFileSync(OVERRIDES_FILE, "utf-8"));
  } catch {
    return {};
  }
}

function saveOverrides(overrides: Record<string, string>) {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  writeFileSync(OVERRIDES_FILE, JSON.stringify(overrides));
}

router.get("/password-overrides", (_req, res) => {
  res.json(loadOverrides());
});

router.post("/password-overrides", (req, res) => {
  const { username, password } = req.body as { username?: string; password?: string };
  if (!username || !password) {
    res.status(400).json({ error: "username and password required" });
    return;
  }
  const overrides = loadOverrides();
  overrides[username.toLowerCase()] = password;
  saveOverrides(overrides);
  res.json({ success: true });
});

router.delete("/password-overrides/:username", (req, res) => {
  const { username } = req.params;
  const overrides = loadOverrides();
  delete overrides[username.toLowerCase()];
  saveOverrides(overrides);
  res.json({ success: true });
});

export default router;
