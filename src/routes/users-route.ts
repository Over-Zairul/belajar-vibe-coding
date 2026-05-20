import { Elysia, t } from "elysia";
import { registerUser, loginUser, getCurrentUser } from "../services/users-services";

export const usersRoute = new Elysia({ prefix: "/api" })
  .post(
    "/users",
    async ({ body, set }) => {
      try {
        await registerUser(body);
        return { data: "OK" };
      } catch (error: any) {
        if (error.message === "Email sudah terdaftar") {
          set.status = 400;
          return { error: "Email sudah terdaftar" };
        }
        set.status = 500;
        return { error: "Internal Server Error", message: error.message };
      }
    },
    {
      body: t.Object({
        name: t.String(),
        email: t.String(),
        password: t.String(),
      }),
    }
  )
  .post(
    "/users/login",
    async ({ body, set }) => {
      try {
        const token = await loginUser(body);
        return { data: token };
      } catch (error: any) {
        if (error.message === "Email atau password salah") {
          set.status = 400;
          return { error: "Email atau password salah" };
        }
        set.status = 500;
        return { error: "Internal Server Error", message: error.message };
      }
    },
    {
      body: t.Object({
        email: t.String(),
        password: t.String(),
      }),
    }
  )
  .get(
    "/users/current",
    async ({ headers, set }) => {
      try {
        const authHeader = headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          set.status = 401;
          return { error: "unauthorized" };
        }

        const token = authHeader.substring(7);
        const user = await getCurrentUser(token);
        
        return { data: user };
      } catch (error: any) {
        if (error.message === "unauthorized") {
          set.status = 401;
          return { error: "unauthorized" };
        }
        set.status = 500;
        return { error: "Internal Server Error", message: error.message };
      }
    }
  );
