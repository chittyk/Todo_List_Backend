require('dotenv').config()
const express = require('express')
const cors = require('cors')
const connectDb = require('./config/db')
const todoRotutes= require('./routes/todoRoutes')


const app = express()
app.use(cors())
app.use(express.json())

//connnect db
connectDb() 

app.use('/',todoRotutes )

//CREATEING SERVER
const PORT = process.env.PORT
app.listen(PORT,()=>{
    console.log(`server is running at http://localhost:${PORT}`)
})