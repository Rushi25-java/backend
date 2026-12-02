const jwt = require("jsonwebtoken")

const User = require("../models/User")
const authenticate = async (req,res,next)=>{
    try{
        const authHeader =await req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({
                message:"Header is missing"
            })
        }



        const parts = await authHeader.split(" ");
      

        const token= parts[1]
        const decoded = await jwt.verify(
            token,
            process.env.JWT_SECRET
        )
        console.log(decoded)
        const user = await User.findById(decoded.id).select("-password");

        if (!user){
            return res.status(401).json({
                message:"user not found"
            })
        }

        req.user=user;

        next()
    }
    catch(err){
        return res.status(401).json({
            message:"invalid token"
        });
        
    }
}

module.exports = {authenticate}