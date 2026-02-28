import { ChatOllama } from "@langchain/ollama";
import { z } from "zod";

const model = new ChatOllama({
  model: "llama3:8b",
  temperature: 0,
  format: "json",
});

const synthSchema = z.object({
  content: z.string(),
  structuredJson:
    z.object({
      executiveSummary: z.string(),
      keyInsights: z.array(z.string()),
      risks: z.array(z.string()),
      conclusion: z.string(),
    })
})

const synthModel = model.withStructuredOutput(synthSchema);

export async function synthesizerAgent(findings: any[]) {
  console.log("Synthesizing...");
  return synthModel.invoke(`
You are a research report generator.

Return STRICT JSON in this format:

{
  "content": string,
  structuredJson: {
    "executiveSummary": string,
    "keyInsights": string[],
    "risks": string[],
    "conclusion": string
  }
}

Use ONLY the verified findings provided.

Findings:
${JSON.stringify(findings)}
`);
}
