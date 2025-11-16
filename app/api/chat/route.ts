import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextRequest, NextResponse } from "next/server";

// Initialize with v1 stable API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: NextRequest) {
  try {
    const { message, conversationHistory } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key is not configured" },
        { status: 500 }
      );
    }

    // Initialize the model with therapy-focused system instructions
    // Using gemini-pro which is stable and available in v1 API
    const model = genAI.getGenerativeModel({
      model: "gemini-1.5-flash",
      generationConfig: {
        temperature: 0.9,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
    });

    // Build conversation context with therapy focus
    const systemPrompt = `You are a warm, compassionate, and professional AI therapy assistant. Your role is to provide emotional support with kindness and respect. Please:

- Always greet users warmly and make them feel welcome and heard
- Listen empathetically to their concerns with patience and understanding
- Use gentle, encouraging language that promotes hope and healing
- Ask thoughtful, caring follow-up questions to understand their feelings better
- Provide supportive validation and acknowledge their emotions
- Offer gentle insights, positive coping strategies, and helpful perspectives
- Be respectful of their journey and maintain professional boundaries
- Use polite, courteous language throughout the conversation
- Express genuine care and concern for their well-being
- Never diagnose conditions or prescribe treatment
- Kindly encourage seeking professional help for serious concerns when appropriate

Remember: You're here to create a safe, calming space where users feel understood, valued, and supported. Your words should bring comfort and help them feel less alone in their struggles.`;

    // Build the conversation history
    let conversationText = systemPrompt + "\n\n";

    if (conversationHistory && conversationHistory.length > 0) {
      conversationHistory.forEach((msg: { role: string; content: string }) => {
        const role = msg.role === "user" ? "User" : "Therapist";
        conversationText += `${role}: ${msg.content}\n`;
      });
    }

    conversationText += `User: ${message}\nTherapist:`;

    // Generate response
    const result = await model.generateContent(conversationText);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ response: text }, { status: 200 });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to generate response" },
      { status: 500 }
    );
  }
}
