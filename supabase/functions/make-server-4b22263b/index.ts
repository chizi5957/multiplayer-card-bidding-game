import { Hono } from "https://deno.land/x/hono@v4.3.11/mod.ts";
import { cors } from "https://deno.land/x/hono@v4.3.11/middleware.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.8";

const app = new Hono();

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Supabase client
const getSupabase = () => {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );
};

// Health check endpoint
app.get("/make-server-4b22263b/health", (c) => {
  return c.json({ status: "ok" });
});

// Storage endpoint - set value
app.post("/make-server-4b22263b/storage/set", async (c) => {
  try {
    const { key, value } = await c.req.json();

    if (!key) {
      return c.json({ error: "Key is required" }, 400);
    }

    const supabase = getSupabase();

    if (value === null || value === undefined) {
      const { error } = await supabase.from("kv_store_4b22263b").delete().eq("key", key);
      if (error) throw error;
    } else {
      const { error } = await supabase.from("kv_store_4b22263b").upsert({ key, value });
      if (error) throw error;
    }

    return c.json({ success: true });
  } catch (error) {
    console.error("Error in storage/set:", error);
    return c.json({ error: error.message || String(error) }, 500);
  }
});

// Storage endpoint - get value
app.get("/make-server-4b22263b/storage/get", async (c) => {
  try {
    const key = c.req.query("key");

    if (!key) {
      return c.json({ error: "Key is required" }, 400);
    }

    const supabase = getSupabase();
    const { data, error } = await supabase.from("kv_store_4b22263b").select("value").eq("key", key).maybeSingle();

    if (error) throw error;

    return c.json({ value: data?.value ?? null });
  } catch (error) {
    console.error("Error in storage/get:", error);
    return c.json({ error: error.message || String(error) }, 500);
  }
});

Deno.serve(app.fetch);
