import { StateGraph } from "@langchain/langgraph";
import { plannerAgent } from "./planner.js";
import { researchAgent } from "./research.js";
import { verifierAgent } from "./verifier.js";
import { synthesizerAgent } from "./synthesizer.js";
import { ResearchAnnotation } from "./state.js";
import prisma from "../db/prisma.js";

const graphBuilder = new StateGraph(ResearchAnnotation);

const plannerNode = async (state: typeof ResearchAnnotation.State) => {
  const subquestions = await plannerAgent(state.query);
  return {
    subquestions
  }
}

const researchNode = async (state: typeof ResearchAnnotation.State) => {
  type Finding = typeof state['findings'][number];
  const findings: Finding[] = await Promise.all(
    state.subquestions.map(async (question) => {
      const result = await researchAgent(question);
      const finding: Finding = {
        question,
        summary: result.summary,
        sources: result.sources,
        verified: false,
        confidence: 0
      }
      return finding;
    })
  )
  return { findings }
}

const verifierNode = async (state: typeof ResearchAnnotation.State) => {
  type Finding = typeof state['findings'][number];
  const verifiedFindings: Finding[] = await verifierAgent(state.findings);
  return { findings: verifiedFindings };
}

const synthesizerNode = async (state: typeof ResearchAnnotation.State) => {
  const result = await synthesizerAgent(state.findings.filter(f => f.verified));
  return {
    finalReport: result
  }
}

const persistVerifiedResearchNode = async (state: typeof ResearchAnnotation.State) => {
  await prisma.finding.deleteMany({
    where: { jobId: state.jobId },
  });
  await prisma.finding.createMany({
    data: state.findings.map((f) => ({
      jobId: state.jobId,
      question: f.question,
      summary: f.summary,
      sources: f.sources,
      verified: f.verified ?? false,
      confidence: f.confidence ?? null,
    })),
  });

  await prisma.researchJob.update({
    where: { id: state.jobId },
    data: {
      status: "IN_PROGRESS",
      progressStage: "VERIFIED",
    },
  });
  return {}
}

const persistFinalReportNode = async (state: typeof ResearchAnnotation.State) => {
  if (!state.finalReport) return {};

  await prisma.$transaction([
    prisma.finalReport.upsert({
      where: { jobId: state.jobId },
      update: {
        content: state.finalReport.content,
        structuredJson: state.finalReport.structuredJson,
      },
      create: {
        jobId: state.jobId,
        content: state.finalReport.content,
        structuredJson: state.finalReport.structuredJson,
      },
    }),
    prisma.researchJob.update({
      where: { id: state.jobId },
      data: {
        status: "COMPLETE",
        progressStage: "REPORT_READY",
      },
    }),
  ]);

  return {};
};

export const graph = graphBuilder
  .addNode("plannerNode", plannerNode)
  .addNode("researchNode", researchNode)
  .addNode("verifierNode", verifierNode)
  .addNode("persistVerifiedResearchNode", persistVerifiedResearchNode)
  .addNode("synthesizerNode", synthesizerNode)
  .addNode("persistFinalReportNode", persistFinalReportNode)
  .addEdge("__start__", "plannerNode")
  .addEdge("plannerNode", "researchNode")
  .addEdge("researchNode", "verifierNode")
  .addEdge("verifierNode", "persistVerifiedResearchNode")
  .addEdge("persistVerifiedResearchNode", "synthesizerNode")
  .addEdge("synthesizerNode", "persistFinalReportNode")
  .addEdge("persistFinalReportNode", "__end__")
  .compile();
