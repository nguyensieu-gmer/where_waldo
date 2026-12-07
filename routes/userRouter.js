const { Router } = require("express");
const userRouter = Router();
const userController = require("../controllers/userController");

userRouter.post("/", userController.postAddNewUser);
userRouter.get("/", userController.getAllUser);

module.exports = userRouter;
