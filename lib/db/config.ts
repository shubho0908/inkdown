export function isDatabaseConfigured() {
  return Boolean(
    process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL,
  );
}
