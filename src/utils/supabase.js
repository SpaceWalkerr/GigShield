import { createClient } from "@supabase/supabase-js";
import { database } from "./accounts";

if (!database) {
  console.info("No Supabase project is connected. Accounts are off and everything stays on this phone.");
}

export const supabase = createClient(database?.url || "http://localhost", database?.key || "none", {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
