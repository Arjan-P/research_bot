import { Queue } from "bullmq";

export const researchQueue = new Queue("research", {
  connection: {
    host: "localhost",
    port: 6379,
  },
});
