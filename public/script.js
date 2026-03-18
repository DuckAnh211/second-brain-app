const TOKEN_KEY = "secondBrainToken"
const AI_KEY = "secondBrainAiEnabled"
const itemForm = document.getElementById("itemForm")
const editingId = document.getElementById("editingId")
const formTitle = document.getElementById("formTitle")
const submitBtn = document.getElementById("submitBtn")
const resetBtn = document.getElementById("resetBtn")
const refreshBtn = document.getElementById("refreshBtn")
const loadDemoBtn = document.getElementById("loadDemoBtn")
const newItemBtn = document.getElementById("newItemBtn")
const logoutBtn = document.getElementById("logoutBtn")
const generatePreviewSummaryBtn = document.getElementById("generatePreviewSummaryBtn")
const statusBox = document.getElementById("status")
const previewBox = document.getElementById("preview")
const attachmentInput = document.getElementById("attachment")
const itemsList = document.getElementById("itemsList")
const searchInput = document.getElementById("searchInput")
const typeFilter = document.getElementById("typeFilter")
const tagFilter = document.getElementById("tagFilter")
const tagChips = document.getElementById("tagChips")
const itemCount = document.getElementById("itemCount")
const tagCount = document.getElementById("tagCount")
const pinnedCount = document.getElementById("pinnedCount")
const imageCount = document.getElementById("imageCount")
const aiIndicator = document.getElementById("aiIndicator")

let allItems = []
let allTags = []

function getToken(){
  return localStorage.getItem(TOKEN_KEY) || ""
}

function isAiEnabled(){
  return localStorage.getItem(AI_KEY) === "true"
}

function updateAiIndicator(){
  const enabled = isAiEnabled()
  aiIndicator.textContent = `AI summary: ${enabled ? "on" : "off"}`
  aiIndicator.className = `ai-indicator${enabled ? "" : " off"}`
}

function setStatus(message, kind = ""){
  statusBox.className = `status${kind ? ` ${kind}` : ""}`
  statusBox.textContent = message
}

function authHeaders(extra = {}){
  return {
    Authorization: `Bearer ${getToken()}`,
    ...extra
  }
}

function ensureAuthed(){
  if(!getToken()){
    window.location.replace("/login")
    return false
  }
  document.body.classList.remove("locked")
  return true
}

function handleUnauthorized(response){
  if(response.status === 401){
    localStorage.removeItem(TOKEN_KEY)
    window.location.replace("/login")
    return true
  }
  return false
}

function formatDate(value){
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value))
}

function escapeHtml(text){
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
}

function setPreview(src){
  if(!src){
    previewBox.innerHTML = "Image preview will appear here when you select a file."
    return
  }

  previewBox.innerHTML = `<img src="${src}" alt="Attachment preview">`
}

attachmentInput.addEventListener("change", ()=>{
  const file = attachmentInput.files?.[0]
  if(!file){
    setPreview("")
    return
  }

  const objectUrl = URL.createObjectURL(file)
  setPreview(objectUrl)
  window.setTimeout(()=>URL.revokeObjectURL(objectUrl), 2000)
})

function resetForm(){
  itemForm.reset()
  editingId.value = ""
  formTitle.textContent = "Quick capture"
  submitBtn.textContent = "Save item"
  setStatus("")
  setPreview("")
}

function fillForm(item){
  editingId.value = item._id
  formTitle.textContent = `Editing: ${item.title}`
  submitBtn.textContent = "Save changes"
  itemForm.title.value = item.title || ""
  itemForm.type.value = item.type || "note"
  itemForm.source.value = item.source || ""
  itemForm.url.value = item.url || ""
  itemForm.content.value = item.content || ""
  itemForm.tags.value = (item.tags || []).join(", ")
  itemForm.summary.value = item.summary || ""
  itemForm.isPinned.checked = Boolean(item.isPinned)
  setPreview(item.attachment?.url || "")
  window.scrollTo({ top: 0, behavior: "smooth" })
}

function renderTagFilters(tags){
  const currentTag = tagFilter.value
  tagFilter.innerHTML = '<option value="">All tags</option>'
  tagChips.innerHTML = ""

  tags.forEach((tag)=>{
    const option = document.createElement("option")
    option.value = tag
    option.textContent = tag
    tagFilter.appendChild(option)

    const chip = document.createElement("button")
    chip.type = "button"
    chip.className = `chip${currentTag === tag ? " active" : ""}`
    chip.textContent = `#${tag}`
    chip.addEventListener("click", ()=>{
      tagFilter.value = tagFilter.value === tag ? "" : tag
      renderTagFilters(tags)
      renderItems()
    })
    tagChips.appendChild(chip)
  })

  tagFilter.value = tags.includes(currentTag) ? currentTag : ""
}

function getFilteredItems(){
  const search = searchInput.value.trim().toLowerCase()
  const type = typeFilter.value.trim()
  const tag = tagFilter.value.trim().toLowerCase()

  return allItems.filter((item)=>{
    if(type && item.type !== type){
      return false
    }
    if(tag && !(item.tags || []).includes(tag)){
      return false
    }
    if(!search){
      return true
    }
    const haystack = [item.title, item.content, item.summary, item.url, ...(item.tags || [])].join(" ").toLowerCase()
    return haystack.includes(search)
  })
}

function renderItems(){
  const filteredItems = getFilteredItems()
  itemCount.textContent = String(allItems.length)
  tagCount.textContent = String(allTags.length)
  pinnedCount.textContent = String(allItems.filter((item)=>item.isPinned).length)
  imageCount.textContent = String(allItems.filter((item)=>item.attachment?.url).length)

  if(!filteredItems.length){
    itemsList.innerHTML = '<div class="empty">Nothing matched your current search/filter. Try a different keyword or add your first item.</div>'
    return
  }

  itemsList.innerHTML = filteredItems.map((item)=>{
    const tags = (item.tags || []).map((tag)=>`<span class="tag">#${escapeHtml(tag)}</span>`).join("")
    const thumb = item.attachment?.url
      ? `<div class="thumb"><img src="${item.attachment.url}" alt="${escapeHtml(item.title)}"></div>`
      : `<div class="thumb">No image</div>`
    return `
      <article class="card">
        ${thumb}
        <div>
          <div class="meta-top">
            <div>
              <h3>${escapeHtml(item.title)}</h3>
              <p class="sub">${escapeHtml(item.source || "manual")} • Updated ${formatDate(item.updatedAt)}</p>
            </div>
            <span class="type-badge">${escapeHtml(item.type)}</span>
          </div>
          <p class="summary">${escapeHtml(item.summary || item.content || "No summary yet.")}</p>
          ${item.url ? `<p class="sub"><a href="${escapeHtml(item.url)}" target="_blank" rel="noreferrer" style="color:#b8c6ff;">${escapeHtml(item.url)}</a></p>` : ""}
          <div class="tag-list">${tags}</div>
          ${item.isPinned ? '<div class="pin">★ pinned</div>' : ''}
        </div>
        <div class="side-actions">
          <button class="mini-btn" type="button" data-action="edit" data-id="${item._id}">Edit</button>
          <button class="mini-btn" type="button" data-action="copy" data-id="${item._id}">Copy summary</button>
          <button class="mini-btn ai" type="button" data-action="ai" data-id="${item._id}">AI summary</button>
          <button class="mini-btn delete" type="button" data-action="delete" data-id="${item._id}">Delete</button>
        </div>
      </article>
    `
  }).join("")
}

async function loadItems(){
  const params = new URLSearchParams()
  if(searchInput.value.trim()) params.set("q", searchInput.value.trim())
  if(typeFilter.value) params.set("type", typeFilter.value)
  if(tagFilter.value) params.set("tag", tagFilter.value)

  const response = await fetch(`/api/items?${params.toString()}`, { headers: authHeaders() })
  if(handleUnauthorized(response)) return
  const payload = await response.json()
  if(!response.ok){ throw new Error(payload.message || "Unable to load items.") }
  allItems = payload.items || []
  allTags = payload.tags || []
  renderTagFilters(allTags)
  renderItems()
}

async function createDemoItem(){
  const formData = new FormData()
  formData.set("title", "Interesting article about memory systems")
  formData.set("type", "link")
  formData.set("source", "demo")
  formData.set("url", "https://example.com/knowledge-system")
  formData.set("content", "Ideas about capturing notes quickly, searching semantically later, and connecting related information into a working second brain.")
  formData.set("tags", "knowledge, notes, ai")
  formData.set("isPinned", "true")
  const response = await fetch("/api/items", { method: "POST", headers: authHeaders(), body: formData })
  if(handleUnauthorized(response)) return
  const payload = await response.json()
  if(!response.ok){ throw new Error(payload.message || "Unable to create demo item.") }
}

itemForm.addEventListener("submit", async (event)=>{
  event.preventDefault()
  setStatus(editingId.value ? "Saving changes..." : "Saving item...")
  const formData = new FormData(itemForm)
  formData.set("isPinned", String(itemForm.isPinned.checked))
  try{
    const isEditing = Boolean(editingId.value)
    const response = await fetch(isEditing ? `/api/items/${editingId.value}` : "/api/items", {
      method: isEditing ? "PUT" : "POST",
      headers: authHeaders(),
      body: formData
    })
    if(handleUnauthorized(response)) return
    const payload = await response.json()
    if(!response.ok){ throw new Error(payload.message || "Unable to save item.") }
    setStatus(isEditing ? "Item updated." : "Item created.", "success")
    resetForm()
    await loadItems()
  }catch(error){
    setStatus(error.message, "error")
  }
})

itemsList.addEventListener("click", async (event)=>{
  const button = event.target.closest("button[data-action]")
  if(!button) return
  const { action, id } = button.dataset
  const item = allItems.find((entry)=>entry._id === id)
  if(!item) return

  if(action === "edit"){
    fillForm(item)
    return
  }
  if(action === "copy"){
    await navigator.clipboard.writeText(item.summary || item.content || item.title)
    setStatus("Summary copied.", "success")
    return
  }
  if(action === "ai"){
    if(!isAiEnabled()){
      setStatus("AI summary is disabled. Add OPENAI_API_KEY on the server first.", "warning")
      return
    }
    setStatus("Generating AI summary...")
    const response = await fetch(`/api/items/${id}/ai-summary`, { method: "POST", headers: authHeaders() })
    if(handleUnauthorized(response)) return
    const payload = await response.json()
    if(!response.ok){ setStatus(payload.message || "Unable to generate AI summary.", "error"); return }
    setStatus("AI summary updated.", "success")
    await loadItems()
    return
  }
  if(action === "delete"){
    if(!window.confirm(`Delete \"${item.title}\"?`)) return
    const response = await fetch(`/api/items/${id}`, { method: "DELETE", headers: authHeaders() })
    if(handleUnauthorized(response)) return
    const payload = await response.json()
    if(!response.ok){ setStatus(payload.message || "Unable to delete item.", "error"); return }
    if(editingId.value === id) resetForm()
    setStatus("Item deleted.", "success")
    await loadItems()
  }
})

;[searchInput, typeFilter, tagFilter].forEach((element)=>{
  element.addEventListener("input", renderItems)
  element.addEventListener("change", renderItems)
})

refreshBtn.addEventListener("click", ()=>loadItems().catch((error)=>setStatus(error.message, "error")))
resetBtn.addEventListener("click", resetForm)
newItemBtn.addEventListener("click", ()=>{ resetForm(); window.scrollTo({ top:0, behavior:'smooth' }) })
logoutBtn.addEventListener("click", ()=>{ localStorage.removeItem(TOKEN_KEY); window.location.replace('/login') })
loadDemoBtn.addEventListener("click", ()=>createDemoItem().then(()=>loadItems()).then(()=>setStatus("Demo item created.", "success")).catch((error)=>setStatus(error.message, "error")))
generatePreviewSummaryBtn.addEventListener("click", ()=>{
  if(!isAiEnabled()){
    setStatus("AI summary is disabled. Add OPENAI_API_KEY on the server first.", "warning")
    return
  }
  setStatus("Save the item first, then use AI summary on the card.", "warning")
})

updateAiIndicator()
if(ensureAuthed()){
  loadItems().catch((error)=>setStatus(error.message, "error"))
}
