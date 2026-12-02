const { default: mongoose } = require("mongoose");
const monoose= require("mongoose");

const connectDB= async ()=>{
    try{
        const connection= await mongoose.connect(process.env.MONGO_URL);
        console.log("database connected")

    }
    catch(err){
        console.log("databse connection error",err);


    }


}

module.exports=connectDB;