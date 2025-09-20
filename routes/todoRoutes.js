const express = require('express')
const { register, login, add, edit, deleteTodo, getTodos } = require('../controller/todoController')
const auth = require('../middleware/auth')
const router = express.Router()

router.post('/register',register)
router.post('/login', login )

router.get("/getTodos",auth,getTodos)
router.post('/add',auth,add)
router.put('/edit/:id',auth,edit)
router.put('/delete/:id',auth,deleteTodo)
module.exports=router