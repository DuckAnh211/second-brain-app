const env = require("../config/env")

async function generateItemSummary({ title, content, url, type, tags }){
  if(!env.openAiApiKey){
    const error = new Error("OPENAI_API_KEY is missing. Add it to enable AI summary.")
    error.statusCode = 400
    throw error
  }

  const prompt = [
    `Type: ${type || "note"}`,
    `Title: ${title || ""}`,
    `URL: ${url || ""}`,
    `Tags: ${(tags || []).join(", ")}`,
    `Content:\n${content || ""}`
  ].join("\n\n")

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.openAiApiKey}`
    },
    body: JSON.stringify({
      model: env.openAiModel,
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content: "You summarize personal notes, ideas, links, and snippets. Return concise JSON with keys summary and tags. summary should be 1-2 sentences, tags should be 3-6 short lowercase tags."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "item_summary",
          schema: {
            type: "object",
            additionalProperties: false,
            properties: {
              summary: { type: "string" },
              tags: {
                type: "array",
                items: { type: "string" }
              }
            },
            required: ["summary", "tags"]
          }
        }
      }
    })
  })

  const payload = await response.json()
  if(!response.ok){
    const error = new Error(payload.error?.message || "Unable to generate AI summary.")
    error.statusCode = response.status
    throw error
  }

  const contentText = payload.choices?.[0]?.message?.content || "{}"
  const parsed = JSON.parse(contentText)
  return {
    summary: String(parsed.summary || "").trim(),
    tags: Array.isArray(parsed.tags) ? parsed.tags.map((tag)=>String(tag).trim().toLowerCase()).filter(Boolean) : []
  }
}

module.exports = {
  generateItemSummary
}
