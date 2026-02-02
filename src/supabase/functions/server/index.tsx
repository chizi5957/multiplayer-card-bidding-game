import { Hono } from "npm:hono@4";
import { cors } from "npm:hono@4/cors";
import { logger } from "npm:hono@4/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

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
    
    // If value is null or undefined, delete the key instead of storing null
    if (value === null || value === undefined) {
      await kv.del(key);
    } else {
      await kv.set(key, value);
    }
    
    return c.json({ success: true });
  } catch (error) {
    const errorMsg = error?.message || String(error);
    // Check for database connectivity issues - silently return 503
    if (errorMsg.includes('521') || errorMsg.includes('Web server is down') || errorMsg.includes('<!DOCTYPE html>')) {
      return c.json({ error: "Database temporarily unavailable" }, 503);
    }
    console.error("Error in storage/set:", errorMsg);
    return c.json({ error: errorMsg }, 500);
  }
});

// Storage endpoint - get value
app.get("/make-server-4b22263b/storage/get", async (c) => {
  try {
    const key = c.req.query("key");
    
    if (!key) {
      return c.json({ error: "Key is required" }, 400);
    }
    
    const value = await kv.get(key);
    return c.json({ value });
  } catch (error) {
    const errorMsg = error?.message || String(error);
    // Check for database connectivity issues - silently return 503
    if (errorMsg.includes('521') || errorMsg.includes('Web server is down') || errorMsg.includes('<!DOCTYPE html>')) {
      return c.json({ error: "Database temporarily unavailable" }, 503);
    }
    console.error("Error in storage/get:", errorMsg);
    return c.json({ error: errorMsg }, 500);
  }
});

Deno.serve(app.fetch);