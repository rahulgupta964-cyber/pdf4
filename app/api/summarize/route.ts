import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ error: "Server is missing OPENAI_API_KEY. Add it to your environment variables." }, { status: 500 });
    }
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return NextResponse.json({ error: "Please attach a PDF file." }, { status: 400 });
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json({ error: "Only PDF files are supported." }, { status: 400 });
    }
    const maxMb = Number(process.env.MAX_PDF_MB || 4);
    if (file.size > maxMb * 1024 * 1024) {
      return NextResponse.json({ error: `The maximum PDF size is ${maxMb} MB.` }, { status: 413 });
    }
    const bytes = Buffer.from(await file.arrayBuffer());
    if (bytes.subarray(0, 5).toString() !== "%PDF-") {
      return NextResponse.json({ error: "This file does not appear to be a valid PDF." }, { status: 400 });
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const uploaded = await client.files.create({
      file: new File([bytes], file.name, { type: "application/pdf" }),
      purpose: "user_data"
    });

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
      input: [{
        role: "user",
        content: [
          { type: "input_file", file_id: uploaded.id, detail: "high" },
          { type: "input_text", text: `Act as a meticulous document analyst. Read the entire PDF and produce a useful, faithful business-ready summary in Markdown.

Use this structure:
## Executive overview
Explain the purpose and central message in 1–3 concise paragraphs.

## Key takeaways
List the most important points, prioritising material facts and decisions.

## Important details
Capture relevant names, dates, amounts, metrics, obligations, timelines, and section-specific details. Do not invent missing information.

## Risks, gaps & considerations
Identify explicit risks and reasonable concerns. Clearly distinguish what the document states from your interpretation.

## Actions & next steps
List concrete actions, owners or deadlines only when the document identifies them. Mark unspecified owners/deadlines as "Not specified".

## Bottom line
Give a short practical conclusion.

Accuracy rules:
- Do not hallucinate facts, figures, page references, quotations, or conclusions.
- Preserve important caveats and conflicting information.
- If information is absent, say "Not specified in the document".
- If the PDF is scanned or unreadable, disclose limitations.
- Be concise but sufficiently detailed for a professional reader.
- This is a summary, not legal, financial or medical advice.` }
        ]
      }]
    });

    return NextResponse.json({ summary: response.output_text || "The model did not return a text summary.", fileId: uploaded.id });
  } catch (error) {
    console.error("PDF summary error:", error);
    const message = error instanceof Error ? error.message : "Unexpected server error.";
    return NextResponse.json({ error: message.includes("API") ? message : "Unable to process this PDF. Please try again or use a smaller file." }, { status: 500 });
  }
}
