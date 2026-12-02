const express= require("express")
const {registerController,verifyEmail,login,forgetPassword}= require("../Conroller/authController")
const {authenticate}= require("../middleware/authmidddleware")
const router= express.Router()

router.post("/register",registerController)
router.get("/get",function (req,res){
    res.send("hi fromm the server")
})
router.get("/verify-email/:token",verifyEmail)
router.post("/login",login)
router.post("/profile",authenticate,(req,res)=>{
    res.json({
        message:"profile accessed sucessfully"
        
    })
})
router.post("/forgetpassword",forgetPassword)


module.exports= router