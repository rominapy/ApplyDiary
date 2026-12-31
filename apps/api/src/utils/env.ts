import dotenv from "dotenv";

dotenv.config();

function readEnv(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }
  return value;
}

const jwtSecret = readEnv("JWT_SECRET");
if (process.env.NODE_ENV === "production" && jwtSecret.trim().length < 32) {
  throw new Error("Set JWT_SECRET to a random secret of at least 32 characters in production");
}

export const env = {
  port: Number(readEnv("PORT", "4000")),
  jwtSecret,
  jwtExpiresIn: readEnv("JWT_EXPIRES_IN", "7d"),
  clientOrigin: readEnv("CLIENT_ORIGIN", process.env.RENDER_EXTERNAL_URL || "http://localhost:5173")
};
