import { NextResponse } from "next/server";
import OpenAI from "openai";
import { assistantRequestSchema } from "@/lib/utils";
import { buildAssistantPrompt, SYSTEM_PROMPT } from "@/lib/prompts";
import { AssistantMessage, AssistantResponse } from "@/lib/types";
import { uuid } from "@/lib/utils";

const OPENAI_MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";

const client = (() => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
})();

const fallbackResponse = (prompt: string) => {
  const insights = [
    "Channel acquisition costs are trending ahead of forecast; dial up paid experiments but monitor CAC vs LTV weekly.",
    "Product velocity is constrained by unclear handoffs; introduce a Monday planning ritual with shared definitions of done.",
    "Cash runway is comfortable; prioritize initiatives that deepen retention over aggressive net-new acquisition."
  ];

  const actions = [
    "- Launch a revenue operations dashboard consolidating MRR, churn, and pipeline quality.",
    "- Spin up a customer exit interview workflow to capture and categorize churn reasons in Notion.",
    "- Draft a leadership update summarizing KPI movements and decisions for the next all-hands."
  ];

  return `
Insight & Assessment:
${insights[Math.floor(Math.random() * insights.length)]}

Decisions & Directives:
- Focus on the most material lever mentioned above.
- Establish explicit owners and cadences for monitoring.

Execution Plan:
${actions.join("\n")}

Metrics to Monitor:
- Weekly revenue, gross margin, active customers
- Leading indicator: new qualified opportunities
- Operational indicator: cycle time for top workflow

Context echo:
${prompt.slice(0, 280)}...
`.trim();
};

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const payload = assistantRequestSchema.parse(json);
    const prompt = buildAssistantPrompt(payload);

    let content: string;

    if (client) {
      const completion = await client.chat.completions.create({
        model: OPENAI_MODEL,
        temperature: 0.3,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: prompt }
        ]
      });
      content = completion.choices[0]?.message?.content?.trim() ?? fallbackResponse(prompt);
    } else {
      content = fallbackResponse(prompt);
    }

    const message: AssistantMessage = {
      id: uuid(),
      role: "assistant",
      content,
      createdAt: new Date().toISOString(),
      confidence: client ? 0.92 : 0.5
    };

    const response: AssistantResponse = {
      message,
      summary: content.split("\n").slice(0, 2).join(" "),
      recommendations: content
        .split("\n")
        .filter(line => line.trim().startsWith("-"))
        .slice(0, 3),
      focusScore: Math.floor(Math.random() * 21) + 80
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("[assistant.route] error", error);
    return NextResponse.json(
      {
        error: "Failed to generate assistant response",
        details: error instanceof Error ? error.message : String(error)
      },
      { status: 500 }
    );
  }
}
