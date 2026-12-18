import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

    // Only the super admin can change usernames and passwords
    const authHeader = req.headers.get("Authorization") ?? "";
    const token = authHeader.replace("Bearer ", "");
    const { data: { user: caller } } = await supabaseAdmin.auth.getUser(token);
    if (!caller) throw new Error("Unauthorized");

    const { data: isSuperAdmin } = await supabaseAdmin.rpc("has_role", { _user_id: caller.id, _role: "super_admin" });
    if (!isSuperAdmin) throw new Error("Only the super admin can update users");

    const { userId, username, password, fullName } = await req.json();
    if (!userId) throw new Error("Missing userId");

    const updates: Record<string, unknown> = {};
    if (username) {
      if (!/^[a-zA-Z0-9_]{3,}$/.test(username)) {
        throw new Error("Invalid username (min 3 chars, letters/numbers/underscore)");
      }
      updates.email = `${username.toLowerCase()}@hidayah.local`;
      updates.email_confirm = true;
    }
    if (password) {
      if (password.length < 6) throw new Error("Password must be at least 6 characters");
      updates.password = password;
    }
    if (fullName) {
      updates.user_metadata = { full_name: fullName };
    }

    if (Object.keys(updates).length === 0) {
      throw new Error("No fields to update");
    }

    // Update auth user
    const { error: updateErr } = await supabaseAdmin.auth.admin.updateUserById(userId, updates);
    if (updateErr) throw updateErr;

    // Update profile full_name if provided
    if (fullName) {
      const { error: profileErr } = await supabaseAdmin
        .from("profiles")
        .update({ full_name: fullName })
        .eq("id", userId);
      if (profileErr) throw profileErr;
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 400,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
