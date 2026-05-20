import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { users } from "../db/schema";

export interface RegisterUserPayload {
  name: string;
  email: string;
  password: string;
}

/**
 * Registers a new user in the database.
 * - Checks if the email is already registered.
 * - Hashes the password using bcrypt.
 * - Inserts the user record.
 * 
 * @param payload The user registration payload containing name, email, and password.
 * @throws Error with message "Email sudah terdaftar" if the email is already in use.
 */
export async function registerUser(payload: RegisterUserPayload): Promise<void> {
  // Check if email already exists
  const existingUsers = await db
    .select()
    .from(users)
    .where(eq(users.email, payload.email));

  if (existingUsers.length > 0) {
    throw new Error("Email sudah terdaftar");
  }

  // Hash password
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(payload.password, saltRounds);

  // Insert user
  await db.insert(users).values({
    name: payload.name,
    email: payload.email,
    password: hashedPassword,
  });
}
