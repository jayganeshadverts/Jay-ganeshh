import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.49.1";
import postgres from "npm:postgres@3.4.5";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-admin-pin",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function jsonRes(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonRes({ error: "Method not allowed" }, 405);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
  const dbUrl = Deno.env.get("SUPABASE_DB_URL") ?? "";

  const pin = (req.headers.get("x-admin-pin") ?? "").trim();
  if (!pin) {
    return jsonRes({ error: "Missing admin PIN" }, 401);
  }

  // Verify PIN against RLS-protected admin_gate
  const gateClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { "x-admin-pin": pin } },
  });
  const { data: gateRow, error: gateErr } = await gateClient
    .from("admin_gate")
    .select("id")
    .maybeSingle();

  if (gateErr || !gateRow) {
    return jsonRes({ error: "Invalid PIN" }, 401);
  }

  const contentType = req.headers.get("content-type") ?? "";

  // Handle multipart file uploads into Storage 'media' bucket
  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") ?? "portfolio");
    if (!(file instanceof File)) {
      return jsonRes({ error: "Missing file" }, 400);
    }

    const safeFolder = folder === "clients" ? "clients" : "portfolio";
    const ext = file.name.split(".").pop()?.toLowerCase() || "png";
    const filePath = `${safeFolder}/${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.${ext}`;

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { error: uploadErr } = await adminClient.storage.from("media").upload(filePath, bytes, {
      contentType: file.type || "image/png",
      cacheControl: "3600",
      upsert: false,
    });
    if (uploadErr) {
      return jsonRes({ error: uploadErr.message }, 500);
    }
    const { data: pub } = adminClient.storage.from("media").getPublicUrl(filePath);
    return jsonRes({ publicUrl: pub.publicUrl });
  }

  // Handle JSON actions: verify / update_pin
  const body = (await req.json().catch(() => ({}))) as {
    action?: string;
    newPin?: string;
  };

  if (body.action === "verify") {
    return jsonRes({ ok: true });
  }

  if (body.action === "update_pin") {
    const newPin = (body.newPin ?? "").trim();
    if (newPin.length < 4) {
      return jsonRes({ error: "New PIN must be at least 4 characters" }, 400);
    }
    const sql = postgres(dbUrl, { prepare: false });
    try {
      await sql`select private.set_admin_pin(${newPin})`;
      return jsonRes({ ok: true });
    } finally {
      await sql.end({ timeout: 2 });
    }
  }

  return jsonRes({ error: "Unknown action" }, 400);
});
