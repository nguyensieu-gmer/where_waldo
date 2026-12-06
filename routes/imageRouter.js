const { Router } = require("express");
const imageRouter = Router();
const imageController = require("../controllers/imageController");

imageRouter.get("/", imageController.getAllImage);
imageRouter.post("/", imageController.postAddImage);

module.exports = imageRouter;
