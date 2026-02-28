import { ChatOllama } from "@langchain/ollama";
import { z } from "zod";

const model = new ChatOllama({
  model: "llama3:8b",
  temperature: 0.5,
  format: "json",
});

const plannerSchema = z.array(z.string());
const plannerModel = model.withStructuredOutput(plannerSchema);

export async function plannerAgent(query: string) {
  console.log("Planning...");
  return plannerModel.invoke(`
    Break the following topic into 4-6 precise researchable sub-questions.
    Return only comma separated string array of sub-questions
    Topic: ${query}
    `);
}

