const mongoose = require('mongoose')

const connectDb =()=>{
    mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log('MONGO DB connected successfully')
    })
    .catch((error)=>{
        console.error("db not connected due to",error)
    })
}

module.exports = connectDb
