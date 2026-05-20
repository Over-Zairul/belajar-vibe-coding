import bcrypt from "bcrypt";
import { eq } from "drizzle-orm";
import { db } from "../db";
import { users, sessions } from "../db/schema";

export interface RegisterUserPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginUserPayload {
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

/**
 * Authenticates a user and creates a session.
 * - Finds user by email.
 * - Checks password validity using bcrypt.compare.
 * - Generates UUID session token.
 * - Saves session to table.
 * 
 * @param payload The login payload containing email and password.
 * @returns The generated UUID session token.
 * @throws Error with message "Email atau password salah" if credentials are invalid.
 */
export async function loginUser(payload: LoginUserPayload): Promise<string> {
  // Find user by email
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, payload.email));

  if (!user) {
    throw new Error("Email atau password salah");
  }

  // Check password match
  const isMatch = await bcrypt.compare(payload.password, user.password);
  if (!isMatch) {
    throw new Error("Email atau password salah");
  }

  // Generate UUID token
  const token = crypto.randomUUID();

  // Create session
  await db.insert(sessions).values({
    token,
    userId: user.id,
  });

  return token;
}
