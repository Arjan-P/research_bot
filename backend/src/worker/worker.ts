import { Worker } from "bullmq";
import { runPipeline } from "../pipeline/researchPipeline.js";
import prisma from "../db/prisma.js";

const worker = new Worker(
  "research",
  async (job) => {
    const { jobId } = job.data;
    try {
      console.log(`Starting ResearchJob: ${jobId}`);
      await runPipeline(jobId);
      console.log(`Finished ResearchJob: ${jobId}`);
    } catch (err) {
      console.error("Job failed: ", err);

      await prisma.researchJob.update({
        where: { id: jobId },
        data: {
          status: "FAILED",
          progressStage: null,
        },
      });
      throw err;
    }
  },
  {
    connection: {
      host: "localhost",
      port: 6379,
    },
  }
)

console.log("Research worker started");
