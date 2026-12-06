const multer = require("multer");
const path = require("node:path");
const fs = require("fs/promises");

// create public/files if not exist
const createPublicDir = async () => {
  try {
    await fs.mkdir("./public/files", { recursive: true });
  } catch (error) {
    console.error(error);
  }
};

createPublicDir();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "./public/files");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
});

module.exports = upload;
