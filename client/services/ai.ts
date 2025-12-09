import api from "@/lib/api"

export interface AiMessage {
  role: "user" | "assistant"
  content: string
}

export const aiService = {
  async ask(message: string): Promise<string> {
    const response = await api.post<{ response: string }>("/api/ai/ask", { message })
    return response.data.response
  },
}
