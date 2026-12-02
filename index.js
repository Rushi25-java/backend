const express= require(("express"))
const dotenv= require("dotenv")
const connectDB= require("./config/db");
const router1 = require("./routers/route");
const routes = require("./routers/route")

dotenv.config();
const app = express();
app.use(express.json());
console.log(process.env.PORT)
connectDB();
app.use("/auth",routes)

app.listen(process.env.PORT,()=>{
    console.log("server is lisening on 8080")
});
