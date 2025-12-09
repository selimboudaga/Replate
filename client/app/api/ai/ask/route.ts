import { generateText } from "ai"

const systemPrompt = `You are a helpful AI assistant for Food Finder, a sustainable food waste reduction app. 
Your role is to help users:
- Browse available food posts from local providers
- Make and manage reservations
- Track their saved posts
- Provide information about food availability, locations, and pricing
- Answer questions about the app features

When responding:
- Be concise and helpful
- Use friendly, conversational language
- Reference specific food items when mentioned
- Help users take actions like reserving food or searching for items
- If unsure about something, suggest they check the app directly

Important: You have access to the app context, so understand that users are looking for discounted food from local businesses to reduce waste.`

export async function POST(request: Request) {
  try {
    const { message } = await request.json()

    if (!message || typeof message !== "string") {
      return Response.json({ error: "Invalid message" }, { status: 400 })
    }

    const { text } = await generateText({
      model: "openai/gpt-4-mini",
      system: systemPrompt,
      prompt: message,
      maxTokens: 256,
    })

    return Response.json({
      response: text,
    })
  } catch (error) {
    console.error("AI API error:", error)
    return Response.json({ error: "Failed to process your request" }, { status: 500 })
  }
}
