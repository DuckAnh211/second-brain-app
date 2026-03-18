const router = require("express").Router()
const Item = require("../models/Item")
const upload = require("../services/uploadService")
const { uploadAttachment, deleteAttachment } = require("../services/cloudinaryService")
const { generateItemSummary } = require("../services/aiService")
const asyncHandler = require("../utils/asyncHandler")
const { authenticate } = require("../middleware/auth")
const { buildItemInput, uniqueNormalizedTags } = require("../utils/itemHelpers")

router.use(authenticate)

router.get(
  "/",
  asyncHandler(async (req, res)=>{
    const query = String(req.query.q || "").trim()
    const type = String(req.query.type || "").trim()
    const tag = String(req.query.tag || "").trim().toLowerCase()

    const filter = {}
    if(type){
      filter.type = type
    }
    if(tag){
      filter.tags = tag
    }
    if(query){
      filter.$or = [
        { title: { $regex: query, $options: "i" } },
        { content: { $regex: query, $options: "i" } },
        { summary: { $regex: query, $options: "i" } },
        { tags: { $regex: query, $options: "i" } }
      ]
    }

    const items = await Item.find(filter).sort({ isPinned: -1, updatedAt: -1 })
    const tags = uniqueNormalizedTags(items.flatMap((item)=>item.tags || []))

    res.json({ items, tags })
  })
)

router.get(
  "/:id",
  asyncHandler(async (req, res)=>{
    const item = await Item.findById(req.params.id)
    if(!item){
      return res.status(404).json({ message: "Item not found." })
    }

    res.json(item)
  })
)

router.post(
  "/",
  upload.single("attachment"),
  asyncHandler(async (req, res)=>{
    const input = buildItemInput(req.body, Boolean(req.file))
    const attachment = req.file ? await uploadAttachment(req.file) : null

    const item = await Item.create({ ...input, attachment })
    res.status(201).json(item)
  })
)

router.put(
  "/:id",
  upload.single("attachment"),
  asyncHandler(async (req, res)=>{
    const item = await Item.findById(req.params.id)
    if(!item){
      return res.status(404).json({ message: "Item not found." })
    }

    const input = buildItemInput(req.body, Boolean(req.file), item)
    let attachment = item.attachment

    if(req.file){
      await deleteAttachment(item.attachment)
      attachment = await uploadAttachment(req.file)
    }

    Object.assign(item, input, { attachment })
    await item.save()

    res.json(item)
  })
)

router.post(
  "/:id/ai-summary",
  asyncHandler(async (req, res)=>{
    const item = await Item.findById(req.params.id)
    if(!item){
      return res.status(404).json({ message: "Item not found." })
    }

    const aiResult = await generateItemSummary(item)
    item.summary = aiResult.summary || item.summary
    item.tags = uniqueNormalizedTags([...(item.tags || []), ...(aiResult.tags || [])])
    await item.save()

    res.json(item)
  })
)

router.delete(
  "/:id",
  asyncHandler(async (req, res)=>{
    const item = await Item.findById(req.params.id)
    if(!item){
      return res.status(404).json({ message: "Item not found." })
    }

    await deleteAttachment(item.attachment)
    await item.deleteOne()

    res.json({ message: "Item deleted." })
  })
)

module.exports = router
