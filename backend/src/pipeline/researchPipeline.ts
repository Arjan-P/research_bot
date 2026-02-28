import { graph } from "../agents/graph.js";
import prisma from "../db/prisma.js";

export async function runPipeline(jobId: string) {
  const researchJob = await prisma.researchJob.findUnique({
    where: {
      id: jobId
    }
  });
  if (!researchJob) {
    throw new Error("Research job not found");
  }
  await prisma.researchJob.update({
    where: { id: jobId },
    data: {
      status: "IN_PROGRESS",
      progressStage: "PLANNING",
    },
  });
  await graph.invoke({
    jobId: researchJob.id,
    query: researchJob.query
  })

  await prisma.researchJob.update({
    where: { id: jobId },
    data: {
      status: "COMPLETE",
      progressStage: "REPORT_READY"
    }
  })
}

