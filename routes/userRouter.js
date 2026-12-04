const express = require("express");
const userRouter = express();
const userController = require("../controllers/userController");

userRouter.post("/", userController.postAddNewUser);

module.exports = userRouter;
