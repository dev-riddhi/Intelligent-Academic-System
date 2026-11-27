import { serve } from "@hono/node-server";
import { env } from "./config/env";
import { app } from "./app";

console.log(
  `🚀 Starting Intelligent Academic System Backend on port ${env.PORT}...`
);

serve(
  {
    fetch: app.fetch,
    port: env.PORT,
  },
  (info) => {
    console.log(`✅ Server is running on http://localhost:${info.port}`);
    console.log(`🔗 API Base: http://localhost:${info.port}/api/v1`);
    console.log(`🩺 Health: http://localhost:${info.port}/api/v1/health`);
  }
);

export default app;
