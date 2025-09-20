const User = require("../models/user");
const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");
const Todos = require("../models/todoSchema");
const user = require("../models/user");

//auth
const register = async (req, res) => {
  console.log(req);
  const { email, name, password } = req.body;
  console.log("email : ", email, "\nname :", name, "\npassword :", password);
  if (!email || !name || !password)
    return res.status(400).json({ msg: "data is missing!" });

  try {
    let user = await User.findOne({ email });
    if (user) return res.status(404).json({ msg: "Email Allready Exist" });

    //hash pass
    const salt = await bcrypt.genSalt(10);
    const hashPassword = await bcrypt.hash(password, salt);

    //create new user
    user = new User({
      name,
      password: hashPassword,
      email,
    });
    await user.save();

    //create jwt token
    const token = jwt.sign(
      { userId: user._id, email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      msg: "user created successfully",
      token,
      user: { id: user._id, email: user.email },
    });
  } catch (error) {
    console.log("server side error due to :", error);
    res.status(500).json({ msg: "Server error" });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ msg: "missing datas" });
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User Is Not Found " });
    console.log("user  data : \n", user);
    //check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(404).json({ msg: "invalid password or email" });

    //create token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(200).json({
      msg: "user successfuly logedIn",
      user: { id: user._id, email: user.email },
      token,
    });
  } catch (error) {
    console.log("server side error due to :", error);
    res.status(500).json({ msg: "Server error" });
  }
};

//todo list
const add = async (req, res) => {
  const { title, description } = req.body;
  const userId = req.header;
  
  console.log(userId);
  if (!userId) res.status(400).json({ msg: "missing user" });
  if (!title || !description)
    return res.status(400).json({ msg: "data is missing" });
  const isExist = await Todos.findOne({ user: userId, title: title });
  
  if (isExist) return res.status(400).json({ msg: "Todo Already Exist" });
  try {
    const newTodo = new Todos({
      title,
      description,
      user: userId,
    });
    await newTodo.save();
    res.status(200).json({ msg: "new Todo is successfully created" });
  } catch (error) {
    console.log("server error due to : \n", error);
    return res.status(502).json({ msg: "server error" });
  }
};

const edit = async (req, res) => {
  const todo = await Todos.findById(req.params.id);
  if (!todo) return res.status(404).json({ msg: "Todo not found" });
  // console.log("sd;lsdfljl;asfdl;asdf:",todo)
  // console.log("bla labb :",req.body)
  const { title, description, completed } = req.body;
  //   const userId = req.header;

  if (title !== undefined) todo.title = title;
  if (description !== undefined) todo.description = description;
  if (completed !== undefined) todo.completed = completed;

  await todo.save();
  res.status(200).json({ msg: "Successfully updated", todo });
};

const deleteTodo = async (req, res) => {
  const todoId = req.params.id;
  try {
    const todo = await Todos.findById(todoId);
    if (!todo) return res.status(404).json({ msg: "Todo Not Found" });

    console.log(todo.user.toString(), "\n", req.header);
    if (todo.user.toString() !== req.header)
      return res.status(403).json({ msg: "access denyed" });
    const title = todo.title;
    await todo.deleteOne();

    res.status(200).json({ msg: `${title} deleted successfuly` });
  } catch (error) {
    console.log("server error : /n", error);
    return res.status(502).json({ msg: "server error!" });
  }
};

const getTodos = async (req, res) => {
  const userId = req.header;
  try {
    const todo = await Todos.find({ user: userId });
    if (!todo) return res.status(401).json({ msg: "No Todo List Founded" });
    console.log("geted todo list", todo);
    res.status(200).json(todo);
  } catch (error) {
    console.log("server error : ", error);
    return res.status(502).json({ msg: "Server Side Error Try Again" });
  }
};

module.exports = {
  register,
  login,
  add,
  edit,
  deleteTodo,
  getTodos,
};
