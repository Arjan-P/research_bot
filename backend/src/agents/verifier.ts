import { ChatOllama } from "@langchain/ollama";
import { z } from "zod";

const model = new ChatOllama({
  model: "llama3:8b",
  temperature: 0,
  format: "json",
});

const verifierSchema = z.array(
  z.object({
    question: z.string(),
    summary: z.string(),
    sources: z.array(z.string()),
    verified: z.boolean(),
    confidence: z.number(),
  })
);

const verifierModel = model.withStructuredOutput(verifierSchema);

export async function verifierAgent(findings: any) {
  console.log("verifying...")
  return verifierModel.invoke(`
  Verify the following research findings.
  Cross-check logical consistency.
  Assign confidence score: 0-1.
  Findings: ${JSON.stringify(findings)}

  Return updated JSON.
  `);
}
