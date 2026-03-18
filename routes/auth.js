const router = require("express").Router()
const env = require("../config/env")
const asyncHandler = require("../utils/asyncHandler")
const { createToken } = require("../middleware/auth")

router.post(
  "/login",
  asyncHandler(async (req, res)=>{
    const username = String(req.body.username || "").trim()
    const password = String(req.body.password || "")

    if(username !== env.adminUsername || password !== env.adminPassword){
      return res.status(401).json({ message: "Invalid username or password." })
    }

    res.json({
      success: true,
      token: createToken(),
      aiEnabled: Boolean(env.openAiApiKey)
    })
  })
)

router.get(
  "/status",
  asyncHandler(async (req, res)=>{
    res.json({ aiEnabled: Boolean(env.openAiApiKey) })
  })
)

module.exports = router
