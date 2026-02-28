import { ChatOllama } from "@langchain/ollama";
import { z } from "zod";

const model = new ChatOllama({
  model: "llama3:8b",
  temperature: 0,
  format: "json",
});
const researchSchema = z.object({
  summary: z.string(),
  sources: z.array(z.string())
});
const researchModel = model.withStructuredOutput(researchSchema);

export async function researchAgent(topic: string) {
  console.log(`Researching: ${topic}`);
  return researchModel.invoke(`
    Research the following question.
    Provide:
    - concise summary
    - list of source URLs

    Return JSON:
    {
      summary: "...",
      sources: ["https://...", ...]
    }

    Question: ${topic}
  `);
}
