const express = require("express")
const path = require("path")
const { connectDatabase } = require("./config/db")
const env = require("./config/env")
const itemsRouter = require("./routes/items")
const { createToken } = require("./middleware/auth")
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler")

const app = express()
const publicDir = path.join(__dirname, "public")

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(express.static(publicDir))

app.get("/health", async (req, res)=>{
  await connectDatabase()
  res.json({ status: "ok" })
})

app.post("/api/auth/login", (req, res)=>{
  const username = String(req.body.username || "").trim()
  const password = String(req.body.password || "")

  if(username !== env.adminUsername || password !== env.adminPassword){
    return res.status(401).json({ message: "Invalid username or password." })
  }

  return res.json({
    success: true,
    token: createToken(),
    aiEnabled: Boolean(env.openAiApiKey)
  })
})

app.get("/api/auth/status", (req, res)=>{
  res.json({ aiEnabled: Boolean(env.openAiApiKey) })
})

app.use("/api/items", itemsRouter)

app.get("/api", (req, res)=>{
  res.json({ message: "Second brain API is running." })
})

app.get("/login", (req, res)=>res.sendFile(path.join(publicDir, "login.html")))

app.use((req, res, next)=>{
  if(req.method === "GET" && !req.path.startsWith("/api") && req.path !== "/health"){
    return res.sendFile(path.join(publicDir, "index.html"))
  }

  next()
})

app.use(notFoundHandler)
app.use(errorHandler)

module.exports = {
  app,
  connectDatabase
}
