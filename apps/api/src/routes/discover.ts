import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";

const boards = { linear: "Linear", ramp: "Ramp" } as const;
const posting = z.object({
  isListed: z.literal(true), title: z.string().trim().min(1), location: z.string(),
  workplaceType: z.enum(["Remote", "Hybrid", "OnSite"]), jobUrl: z.string().url(),
  publishedAt: z.string()
});

async function loadBoard(board: keyof typeof boards) {
  const response = await fetch("https://api.ashbyhq.com/posting-api/job-board/" + board, {
    signal: AbortSignal.timeout(10000)
  });
  if (!response.ok) throw new Error("Board unavailable");
  const { jobs } = z.object({ jobs: z.array(z.unknown()) }).parse(await response.json());
  return jobs.flatMap(raw => {
    const parsed = posting.safeParse(raw);
    if (!parsed.success) return [];
    const job = parsed.data;
    if (!job.jobUrl.startsWith("https://jobs.ashbyhq.com/" + board + "/")) return [];
    return [{
      company: boards[board], role: job.title, location: job.location, url: job.jobUrl,
      type: ({ Remote: "remote", Hybrid: "hybrid", OnSite: "on-site" } as const)[job.workplaceType],
      publishedAt: job.publishedAt
    }];
  });
}

async function loadFeed() {
  const results = await Promise.allSettled([loadBoard("linear"), loadBoard("ramp")]);
  const successes = results.flatMap(r => r.status === "fulfilled" ? [r.value] : []);
  if (!successes.length) throw new Error("Feed unavailable");
  return { jobs: successes.flat().sort((a,b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt)),
    partial: successes.length !== results.length };
}

let pending: ReturnType<typeof loadFeed> | undefined;
let expires = 0;
const router = Router();
router.get("/", requireAuth, async (_req, res) => {
  try {
    if (!pending || Date.now() >= expires) {
      pending = loadFeed();
      expires = Date.now() + 300000;
    }
    res.json(await pending);
  } catch {
    pending = undefined;
    res.status(503).json({ message: "Job boards unavailable" });
  }
});
export default router;
