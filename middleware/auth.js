const jwt = require("jsonwebtoken")
const env = require("../config/env")

function createToken(){
  return jwt.sign({ role: "user" }, env.jwtSecret, { expiresIn: "7d" })
}

function authenticate(req, res, next){
  const authHeader = req.headers.authorization || ""
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null

  if(!token){
    return res.status(401).json({ message: "Authentication required." })
  }

  try{
    req.user = jwt.verify(token, env.jwtSecret)
    next()
  }catch(error){
    return res.status(401).json({ message: "Invalid or expired token." })
  }
}

module.exports = {
  createToken,
  authenticate
}
