const express = require("express");
const imageRouter = express();
const imageController = require("../controllers/imageController");

imageRouter.get("/", imageController.getAllImage);
imageRouter.post("/", imageController.postAddImage);

module.exports = imageRouter;
