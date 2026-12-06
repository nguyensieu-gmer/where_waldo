const upload = require("../lib/multer");
const fileUpload = require("../lib/fileUpload");
const { body, matchedData, validationResult } = require("express-validator");
const prisma = require("../lib/prisma");

// you need to take id of image to attach to an character in the input later
const imageId = 3;

const validate = [
  body("name").trim().notEmpty().withMessage("Your name can not empty"),
  body("positionX")
    .trim()
    .notEmpty()
    .withMessage("Position-X is required")
    .isFloat({ min: 0, max: 100 })
    .withMessage("Position-X must be a number between 0 and 100")
    .toFloat(),
  body("positionY")
    .trim()
    .notEmpty()
    .withMessage("Position-Y is required")
    .isFloat({ min: 0, max: 100 })
    .withMessage("Position-Y must be a number between 0 and 100")
    .toFloat(),
];

const postAddCharacter = [
  upload.single("image_file"),
  validate,
  async (req, res, next) => {
    if (!req.file) {
      console.error("File image is empty");
      return res.status(400).json({ message: "You need to include an image" });
    }
    const result = validationResult(req);
    if (!result.isEmpty()) {
      console.error("validate form error");
      await fileUpload.deleteLocalFile(req.file?.path);
      return res.status(400).json({
        message: "Fail for validating",
        error: result.array(),
      });
    }
    const { name, positionX, positionY } = matchedData(req);
    req.characterInput = { name, positionX, positionY };
    return next();
  },
  async (req, res) => {
    let result = {};
    const { name, positionX, positionY } = req.characterInput;
    try {
      // upload iamge to cloudinary
      result = await fileUpload.uploadToCloundinary(req.file.path);

      await prisma.character.create({
        data: {
          name: name,
          positionX: positionX,
          positionY: positionY,
          imageId: imageId,
          public_id: result.public_id,
          resource_type: result.resource_type,
          url: result.secure_url,
        },
      });
    } catch (error) {
      console.error(error);
      // delete iamge from cloudinary
      await fileUpload.deleteFromCloundinary(
        result.public_id,
        result.resource_type,
      );
      return res.status(500).json({ message: "Fail to upload form" });
    } finally {
      await fileUpload.deleteLocalFile(req.file.path);
    }
    return res.json({ message: "Adding character successful" });
  },
];

const getAllCharacterOfImg = async (req, res) => {
  try {
    const chars = await prisma.character.findMany();
    return res.json({
      message: "Find character successful",
      characters: chars,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Fail to find data from database" });
  }
};

module.exports = { postAddCharacter, getAllCharacterOfImg };
