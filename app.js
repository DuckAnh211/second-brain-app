const express = require("express")
const path = require("path")
const { connectDatabase } = require("./config/db")
const itemsRouter = require("./routes/items")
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

app.use("/api/items", itemsRouter)

app.get("/api", (req, res)=>{
  res.json({ message: "Second brain API is running." })
})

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
