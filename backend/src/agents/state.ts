import { Annotation } from "@langchain/langgraph";

export const ResearchAnnotation = Annotation.Root({
  jobId: Annotation<string>(),
  query: Annotation<string>(),
  subquestions: Annotation<string[]>,
  findings: Annotation<
    {
      question: string;
      summary: string;
      sources: string[];
      verified?: boolean;
      confidence?: number;
    }[]
  >,
    finalReport: Annotation<
    | {
        content: string;
        structuredJson: any;
      }
    | undefined
  >(),
});
