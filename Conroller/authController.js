const bcrypt= require("bcrypt")
const crypto = require("crypto")
const User = require("../models/User")
const { sendEmail } = require("../utils/sendEmail")
const {generateAccessToken, generateRefreshToken}= require("../utils/gennerateToken")
const { log } = require("console")


const registerController = async (req,res)=>{
    
    try{
        const {name,email,password}=req.body
        console.log(name)
        if (!name||!email||!password){
            return res.status(400).json({
                message:"name,email and password required"
            })

        

        }
        if (password.length < 6){
            return res.status(400).json({
                message:"password must be greater that 6 charachter"
            })
        }

        const existingUser= await User.findOne({email});

        if (existingUser){
            return res.status(401).json({
                message:"user already exists"
            })
        }
        const setround=10

        const hassedPassword=  await bcrypt.hash(password,setround)

        const verificationToken= crypto
        .randomBytes(32)
        .toString(("hex"));

        const user = await User.create({
            name,
            email,
            password: hassedPassword,
            verificationToken
        })

        const verficationURL=`${process.env.CLIENT_URL}/auth/verify-email/${verificationToken}`

        await sendEmail({
            to:email,
            subject:"verify your email",
            html:`
            <h2>welcome ${name}</h2>
            <p>please verify you email</p>
            <a href="${verficationURL}>
            verify email</a>`
            
        });
        res.status(201).json({
            message:"registeration successful, check your email"
        })

        
        



    }
    catch(err){
        console.log(err)
    }
}
const verifyEmail = async (req,res)=>{
    try {
        const {token}= req.params;
        console.log(token)

        const user = await User.findOne({
            verificationToken:token
        });

        if(!user){
            return res.status(400).json({
                message:"invalid verificaion token"
            });
        }

        user.isVerified=true;
        user.verificationToken=undefined

        await user.save()

        res.json({
            message:"email verified"
        });

    }
    catch(err){
        console.log(err);
        
    }
}


const login = async (req,res)=>{
    try{
        const {email,password} =  req.body

        const user = await User.findOne({email});

        if(!user){
            return res.status(401).json({
                message:"invalid email or password"
            })
        }

        const matchpassword= await bcrypt.compare(password,user.password);

        if (!matchpassword){
            return res.status(401).json({
                message:"invalid email or pass"
            })
        }

        if (!user.isVerified){
            return res.status(403).json({
                message:"verify email first"
            })
        }

        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        user.refreshToken=refreshToken;

        await user.save()


        res.json({
            message:"logged in sucessfully",
            accessToken,
            refreshToken,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            }
        })



    }
    catch(err){
        console.log(err)
    }
}

const forgetPassword = async (req,res)=>{
    try {
        const {email} = req.body
        const user= await User.findOne({email});

        if(!user){
            return res.json({
                message:"if the email exists the link  is sennt to the mail"
            })
        }

    

    const resetToken = crypto.randomBytes(32).toString("hex");

    user.resetPasswordToken =crypto.createHash("sha256").update(resetToken).digest("hex")

    user.resetPasswordExpire = Date.now()+15 *60*1000;

    await user.save();

    const resetURL = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    await sendEmail({
        to:user.email,
        subject:"Password reset request",
        html :`
        <h2>Password Reset </h2>
        <p>this link will expire in 15 minute </p>
        <a href="${resetURL}">
        reset password </a>`

    })
    res.json({
        message:"if the email exists the link  is sennt to the mail"
    })
    }
    catch (err){
        console.log(err)
    }
}









module.exports= {registerController,verifyEmail,login,forgetPassword}