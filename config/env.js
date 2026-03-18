const path = require("path")
const dotenv = require("dotenv")

dotenv.config({ path: path.join(__dirname, "..", ".env") })

function requireEnv(name){
  const value = process.env[name]
  if(!value || !String(value).trim()){
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return String(value).trim()
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT) || 3001,
  mongodbUri: requireEnv("MONGODB_URI"),
  cloudinary: {
    cloudName: requireEnv("CLOUDINARY_CLOUD_NAME"),
    apiKey: requireEnv("CLOUDINARY_API_KEY"),
    apiSecret: requireEnv("CLOUDINARY_API_SECRET"),
    folder: process.env.CLOUDINARY_FOLDER || "second-brain-app/items"
  }
}
