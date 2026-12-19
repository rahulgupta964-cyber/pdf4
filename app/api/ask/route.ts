import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const maxDuration = 45;

export async function POST(request: NextRequest) {
  try {
    if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: "Server is missing OPENAI_API_KEY." }, { status: 500 });
    const body = await request.json();
    const fileId = typeof body.fileId === "string" ? body.fileId : "";
    const question = typeof body.question === "string" ? body.question.trim() : "";
    if (!fileId.startsWith("file-") || !question || question.length > 2000) {
      return NextResponse.json({ error: "A valid document and question (up to 2,000 characters) are required." }, { status: 400 });
    }
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
      input: [{
        role: "user",
        content: [
          { type: "input_file", file_id: fileId },
          { type: "input_text", text: `Answer the user's question using only the uploaded PDF as your source. If the answer is not present, say so clearly. Do not invent facts. Be concise, cite section names or page numbers only if you can verify them from the PDF.\n\nQuestion: ${question}` }
        ]
      }]
    });
    return NextResponse.json({ answer: response.output_text || "I couldn't find a reliable answer in the document." });
  } catch (error) {
    console.error("PDF question error:", error);
    return NextResponse.json({ error: "Unable to answer this question. Please try again." }, { status: 500 });
  }
}
