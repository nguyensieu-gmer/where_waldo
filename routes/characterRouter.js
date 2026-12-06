const { Router } = require("express");
const characterRouter = Router();
const characterController = require("../controllers/characterController");

characterRouter.get("/", characterController.getAllCharacterOfImg);
characterRouter.post("/", characterController.postAddCharacter);

module.exports = characterRouter;
