import { Elysia } from "elysia";
import { usersRoute } from "./routes/users-route";

const app = new Elysia()
  // Healthcheck endpoint
  .get("/", () => ({
    status: "ok",
    message: "Server is running smoothly",
    timestamp: new Date().toISOString(),
  }))
  
  // Use user routes
  .use(usersRoute)
  .listen(process.env.PORT || 3000);

console.log(
  `🦊 Elysia server is running at ${app.server?.hostname}:${app.server?.port}`
);
