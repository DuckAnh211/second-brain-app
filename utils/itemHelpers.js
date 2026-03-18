function uniqueNormalizedTags(tags){
  return [...new Set((tags || [])
    .map((tag)=>String(tag || "").trim().toLowerCase())
    .filter(Boolean))]
}

function extractTagsFromText(text){
  const matches = String(text || "")
    .toLowerCase()
    .match(/[a-zA-ZÀ-ỹ0-9-]{3,}/g) || []

  const stopWords = new Set(["the", "and", "with", "this", "that", "from", "your", "have", "https", "http", "www", "cho", "cua", "nhung", "mình", "minh", "các", "moi", "mot"])

  return [...new Set(matches.filter((word)=>!stopWords.has(word)).slice(0, 5))]
}

function buildSummary({ title, content, url, type }){
  const segments = [title, content, url].map((part)=>String(part || "").trim()).filter(Boolean)
  const base = segments.join(" — ")
  const shortened = base.length > 180 ? `${base.slice(0, 177)}...` : base
  return shortened || `Saved ${type || "item"}`
}

function buildItemInput(payload, fileProvided, existingItem){
  const title = String(payload.title ?? existingItem?.title ?? "").trim()
  const content = String(payload.content ?? existingItem?.content ?? "").trim()
  const url = String(payload.url ?? existingItem?.url ?? "").trim()
  const type = String(payload.type ?? existingItem?.type ?? "note").trim().toLowerCase()
  const source = String(payload.source ?? existingItem?.source ?? "manual").trim()
  const summary = String(payload.summary || "").trim() || buildSummary({ title, content, url, type })
  const manualTags = String(payload.tags || "").split(",")
  const autoTags = extractTagsFromText(`${title} ${content} ${url}`)
  const tags = uniqueNormalizedTags([...(existingItem?.tags || []), ...manualTags, ...autoTags])

  if(!title){
    const error = new Error("Title is required.")
    error.statusCode = 400
    throw error
  }

  if(type === "image" && !fileProvided && !existingItem?.attachment){
    const error = new Error("Image items need an uploaded image.")
    error.statusCode = 400
    throw error
  }

  return {
    title,
    content,
    url,
    type,
    source,
    summary,
    tags,
    isPinned: String(payload.isPinned ?? existingItem?.isPinned ?? "false") === "true"
  }
}

module.exports = {
  buildItemInput,
  uniqueNormalizedTags
}
