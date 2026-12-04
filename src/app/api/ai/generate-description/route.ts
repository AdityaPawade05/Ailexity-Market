import { NextRequest, NextResponse } from "next/server";
import { callAI } from "@/lib/ai";
import { getProductTypeMeta } from "@/lib/product-types";

export async function POST(req: NextRequest) {
  try {
    const { title, type, price } = await req.json();

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const typeMeta = getProductTypeMeta(type);

    const prompt = `You are an expert copywriter for Ailexity Market, a premium digital marketplace.
Generate a compelling, conversion-focused product description for the following product:

Title: "${title}"
Product Category: ${typeMeta.category}
Product Type: ${typeMeta.label}
Price: $${price || 0}
Audience Guideline: ${typeMeta.sellerTip}

The description must:
1. Start with an engaging, hook-driven opening highlighting the concrete problem it solves.
2. List 3-4 bullet points detailing specific deliverables, workflows, or outcomes.
3. Include clear details on compatibility, format, and what's included.
4. End with an energetic call to action.
5. Avoid exaggerated income claims; promise concrete, achievable, and practical value.
6. Formatted cleanly with Markdown bullet points and bold highlights.
7. Keep it between 120 and 220 words.

Return ONLY the markdown description text, without any conversational preamble or JSON wrappers.`;

    // Note: Our shared callAI utility expects ChatMessage[]
    const reply = await callAI([{ role: "user", content: prompt }]);

    return NextResponse.json({ description: reply.trim() });
  } catch (error) {
    console.error("Generate Description error:", error);
    return NextResponse.json(
      { error: "Failed to generate description. Check your AI API keys." },
      { status: 500 }
    );
  }
}
