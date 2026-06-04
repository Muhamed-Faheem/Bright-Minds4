import { Router } from "express";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";

const router = Router();
const DATA_DIR = join(__dirname, "../data");

const ALLOWED_COLLECTIONS = [
  "students", "teachers", "parents", "registrations", "homework",
  "quizzes", "timetable", "weeklyPlans", "planners", "grades", "customSubjects",
];

function getFilePath(collection: string): string {
  return join(DATA_DIR, `${collection}.json`);
}

function ensureDataDir() {
  if (!existsSync(DATA_DIR)) mkdirSync(DATA_DIR, { recursive: true });
}

router.get("/data/:collection", (req, res) => {
  const { collection } = req.params;
  if (!ALLOWED_COLLECTIONS.includes(collection)) {
    res.status(404).json({ error: "Unknown collection" });
    return;
  }
  const filePath = getFilePath(collection);
  if (!existsSync(filePath)) {
    res.status(404).json({ error: "Not initialized" });
    return;
  }
  try {
    res.json(JSON.parse(readFileSync(filePath, "utf-8")));
  } catch {
    res.status(500).json({ error: "Read error" });
  }
});

router.put("/data/:collection", (req, res) => {
  const { collection } = req.params;
  if (!ALLOWED_COLLECTIONS.includes(collection)) {
    res.status(404).json({ error: "Unknown collection" });
    return;
  }
  if (!Array.isArray(req.body)) {
    res.status(400).json({ error: "Body must be an array" });
    return;
  }
  try {
    ensureDataDir();
    writeFileSync(getFilePath(collection), JSON.stringify(req.body));
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: "Write error" });
  }
});

export default router;
