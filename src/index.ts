import { Elysia, t } from "elysia";
import { db } from "./db";
import { users } from "./db/schema";

const app = new Elysia()
  // Healthcheck endpoint
  .get("/", () => ({
    status: "ok",
    message: "Server is running smoothly",
    timestamp: new Date().toISOString(),
  }))
  
  // Get all users
  .get("/users", async () => {
    try {
      const allUsers = await db.select().from(users);
      return {
        success: true,
        data: allUsers,
      };
    } catch (error: any) {
      return {
        success: false,
        message: "Failed to fetch users from database",
        error: error.message,
      };
    }
  })
  
  // Create user (for verification/testing purposes)
  .post("/users", async ({ body }) => {
    try {
      const [result] = await db.insert(users).values({
        name: body.name,
        email: body.email,
      });
      
      return {
        success: true,
        message: "User created successfully",
        insertId: result.insertId,
      };
    } catch (error: any) {
      return {
        success: false,
        message: "Failed to create user",
        error: error.message,
      };
    }
  }, {
    body: t.Object({
      name: t.String(),
      email: t.String(),
    })
  })
  .listen(process.env.PORT || 3000);

console.log(
  `🦊 Elysia server is running at ${app.server?.hostname}:${app.server?.port}`
);
