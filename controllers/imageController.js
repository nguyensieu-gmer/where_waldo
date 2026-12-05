const upload = require("../lib/multer");
const cloudinary = require("../lib/cloundinary");
const fs = require("node:fs/promises");
const prisma = require("../lib/prisma");
const { body, matchedData, validationResult } = require("express-validator");

const validate = [
  body("name").trim().notEmpty().withMessage("Your name is empty"),
];

const uploadToCloundinary = async (filePath) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
      folder: "where_waldo_top",
      unique_filename: true,
      use_filename: true,
    });
    return result;
  } catch (error) {
    throw new Error(`Cloundinary upload fail ${error.message}`);
  }
};

const deleteFromCloundinary = async (public_id, resource_type) => {
  try {
    await cloudinary.uploader.destroy(public_id, {
      resource_type: resource_type,
      invalidate: true,
    });
  } catch (error) {
    console.error(error);
  }
};

const deleteLocalFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
  } catch (error) {
    // file didn't exist
    if (error.code !== "ENOENT") {
      throw error;
    }
  }
};

const postAddImage = [
  upload.single("image_file"),
  validate,
  async (req, res, next) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
      await deleteLocalFile(req.file?.path);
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
      result = await uploadToCloundinary(req.file.path);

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
      await deleteFromCloundinary(result.public_id, result.resource_type);
      return res.status(500).json({ message: "Fail to upload form" });
    } finally {
      // delete local file
      await deleteLocalFile(req.file.path);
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
