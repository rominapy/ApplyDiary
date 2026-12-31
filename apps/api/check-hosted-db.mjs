let url;
try {
  url = new URL(process.env.DATABASE_URL);
} catch {
  throw new Error("Set DATABASE_URL to the Supabase Session pooler URI.");
}
if (url.searchParams.get("schema") !== "applydiary" || url.searchParams.get("sslmode") !== "require") {
  throw new Error("DATABASE_URL must specify schema=applydiary and sslmode=require before migration.");
}
