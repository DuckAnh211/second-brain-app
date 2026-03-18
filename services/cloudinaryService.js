const { Readable } = require("stream")
const cloudinary = require("../config/cloudinary")
const env = require("../config/env")

function uploadBuffer(buffer, originalName){
  return new Promise((resolve, reject)=>{
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: env.cloudinary.folder,
        resource_type: "image",
        public_id: `${Date.now()}-${String(originalName || "image").replace(/[^a-zA-Z0-9-_]/g, "-")}`
      },
      (error, result)=>{
        if(error){
          reject(error)
          return
        }

        resolve({ url: result.secure_url, publicId: result.public_id, format: result.format || "image" })
      }
    )

    Readable.from(buffer).pipe(uploadStream)
  })
}

async function uploadAttachment(file){
  if(!file){
    return null
  }

  return uploadBuffer(file.buffer, file.originalname)
}

async function deleteAttachment(attachment){
  const publicId = attachment?.publicId
  if(!publicId){
    return
  }

  await cloudinary.uploader.destroy(publicId)
}

module.exports = {
  uploadAttachment,
  deleteAttachment
}
