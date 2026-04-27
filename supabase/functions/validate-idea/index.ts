// Validate Idea — calls Lovable AI Gateway (Gemini) and saves report
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing auth header");

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
    const { data: { user }, error: authError } = await supabase.auth.getUser(
      authHeader.replace("Bearer ", "")
    );
    if (authError || !user) throw new Error("Unauthorized");

    const body = await req.json().catch(() => ({}));
    const ideaText: string = (body?.ideaText ?? "").toString().trim();
    if (ideaText.length < 20) {
      return new Response(JSON.stringify({ error: "Please describe your idea in at least 20 characters." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (ideaText.length > 2000) {
      return new Response(JSON.stringify({ error: "Idea is too long (max 2000 chars)." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Daily limit check
    const today = new Date().toISOString().split("T")[0];
    const { data: profile } = await supabase
      .from("profiles")
      .select("daily_count, last_validated, name")
      .eq("id", user.id)
      .maybeSingle();

    const isNewDay = !profile?.last_validated || profile.last_validated !== today;
    const currentCount = isNewDay ? 0 : (profile?.daily_count ?? 0);
    if (currentCount >= 3) {
      return new Response(
        JSON.stringify({ error: "Daily limit reached. You can validate 3 ideas per day." }),
        { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const systemPrompt = `You are an expert startup analyst, business strategist, and venture capitalist. Analyze startup ideas thoroughly and respond ONLY by calling the provided function with structured JSON. Be realistic, not generous, when scoring.`;

    const userPrompt = `Analyze this startup idea and call the submit_validation function.\n\nStartup Idea: "${ideaText}"`;

    const tool = {
      type: "function",
      function: {
        name: "submit_validation",
        description: "Submit a structured startup-idea validation report.",
        parameters: {
          type: "object",
          additionalProperties: false,
          properties: {
            score: { type: "integer", minimum: 0, maximum: 100, description: "Realistic viability score 0-100." },
            domain: {
              type: "string",
              enum: ["Health","Education","Fintech","SaaS","E-commerce","Social","Logistics","Entertainment","Other"],
            },
            targetUsers: { type: "string", description: "2-3 specific sentences about ideal target users." },
            problemSolved: { type: "string", description: "2-3 sentences explaining the core problem." },
            features: { type: "array", items: { type: "string" }, minItems: 5, maxItems: 5 },
            techStack: { type: "array", items: { type: "string" }, minItems: 4, maxItems: 4 },
            monetization: { type: "string", description: "2-3 sentences on monetization strategy." },
            risks: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 3 },
            improvements: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 3 },
            mvpRoadmap: {
              type: "array", minItems: 4, maxItems: 4,
              items: {
                type: "object", additionalProperties: false,
                properties: {
                  step: { type: "integer" },
                  title: { type: "string" },
                  description: { type: "string" },
                },
                required: ["step","title","description"],
              },
            },
          },
          required: ["score","domain","targetUsers","problemSolved","features","techStack","monetization","risks","improvements","mvpRoadmap"],
        },
      },
    };

    const aiRes = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [tool],
        tool_choice: { type: "function", function: { name: "submit_validation" } },
      }),
    });

    if (aiRes.status === 429) {
      return new Response(JSON.stringify({ error: "AI is currently rate-limited. Please try again in a moment." }), {
        status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (aiRes.status === 402) {
      return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits to continue." }), {
        status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (!aiRes.ok) {
      const errTxt = await aiRes.text();
      console.error("AI error", aiRes.status, errTxt);
      throw new Error("AI analysis failed");
    }

    const aiData = await aiRes.json();
    const toolCall = aiData?.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall) throw new Error("AI did not return structured output");

    const report = JSON.parse(toolCall.function.arguments);

    // Insert idea
    const { data: idea, error: ideaErr } = await supabase
      .from("ideas")
      .insert({ user_id: user.id, idea_text: ideaText, domain: report.domain })
      .select()
      .single();
    if (ideaErr) throw ideaErr;

    // Insert report
    const { data: savedReport, error: reportErr } = await supabase
      .from("reports")
      .insert({
        idea_id: idea.id,
        user_id: user.id,
        score: report.score,
        target_users: report.targetUsers,
        problem_solved: report.problemSolved,
        features: report.features,
        tech_stack: report.techStack,
        monetization: report.monetization,
        risks: report.risks,
        improvements: report.improvements,
        mvp_roadmap: report.mvpRoadmap,
      })
      .select()
      .single();
    if (reportErr) throw reportErr;

    // Update profile counter
    await supabase
      .from("profiles")
      .update({ daily_count: currentCount + 1, last_validated: today })
      .eq("id", user.id);

    return new Response(JSON.stringify({ reportId: savedReport.id, report }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("validate-idea error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
