const mongoose=require('mongoose');

exports.connectDB=async(url)=>{
    try{
        await mongoose.connect(url)
        console.log("MongoDB connected");
    }catch(err){
        console.error(err.message);
        process.exit(1);
    }
}