import express from "express";
import type { Request, Response } from "express";
import prisma from "../db/prisma.js"
import { researchQueue } from "../queue/queue.js"

const app = express();
const PORT = 3000;

app.use(express.json());

app.post("/api/research", async (req: Request, res: Response) => {
  const { query } = req.body;
  const job = await prisma.researchJob.create({
    data: {
      query,
      status: "QUEUED"
    }
  });

  researchQueue.add("run-search", { jobId: job.id });
  res.json({ jobId: job.id });
});

app.listen(PORT, () => {
  console.log(`App listening on port: ${PORT}`);
})
