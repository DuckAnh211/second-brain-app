const { app, connectDatabase } = require("./app")
const env = require("./config/env")

async function start(){
  await connectDatabase()
  app.listen(env.port, ()=>{
    console.log(`Second Brain running at http://localhost:${env.port}`)
  })
}

start().catch((error)=>{
  console.error("Failed to start server", error)
  process.exit(1)
})
