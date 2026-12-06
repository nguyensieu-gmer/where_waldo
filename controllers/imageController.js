const upload = require("../lib/multer");
const fileUpload = require("../lib/fileUpload");
const prisma = require("../lib/prisma");
const { body, matchedData, validationResult } = require("express-validator");

const validate = [
  body("name").trim().notEmpty().withMessage("Your name is empty"),
];

const postAddImage = [
  upload.single("image_file"),
  validate,
  async (req, res, next) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
      await fileUpload.deleteLocalFile(req.file?.path);
      return res
        .status(400)
        .json({ message: "Fail with name", errors: result.array() });
    }
    const { name } = matchedData(req);
    req.imageName = name;
    next();
  },
  async (req, res) => {
    if (!req.file) {
      console.error("file not found!");
      return res.status(400).json({ message: "Fail to load file" });
    }
    let result = {};
    try {
      // upload file into cloundinary
      result = await fileUpload.uploadToCloundinary(req.file.path);

      // upload into database
      await prisma.image.create({
        data: {
          name: req.imageName,
          height: result.height,
          width: result.width,
          public_id: result.public_id,
          resource_type: result.resource_type,
          url: result.secure_url,
        },
      });
    } catch (error) {
      console.error(error);
      // delete image from cloundinary
      await fileUpload.deleteFromCloundinary(
        result.public_id,
        result.resource_type,
      );
      return res.status(500).json({ message: "Fail to upload form" });
    } finally {
      // delete local file
      await fileUpload.deleteLocalFile(req.file.path);
    }
    res.json({ message: "Upload image successful" });
  },
];

const getAllImage = async (req, res) => {
  const images = await prisma.image.findMany();
  res.json({
    message: "Get all image",
    images,
  });
};

module.exports = { postAddImage, getAllImage };
