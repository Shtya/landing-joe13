/** Connection options shared by the site and the scripts. */
export function pgConfig(url = process.env.DATABASE_URL) {
  if (!/\.supabase\.(com|co)(:|\/)/.test(url || '')) return { connectionString: url };
  // Supabase signs with its own CA, which Node does not know: encrypt without
  // checking the certificate rather than sending data in the clear. An sslmode
  // in the address would override this, so it is dropped.
  const address = new URL(url);
  address.searchParams.delete('sslmode');
  return { connectionString: address.toString(), ssl: { rejectUnauthorized: false } };
}
