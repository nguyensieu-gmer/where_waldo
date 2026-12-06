const cloudinary = require("./cloudinary");
const fs = require("fs/promises");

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

module.exports = {
  uploadToCloundinary,
  deleteLocalFile,
  deleteFromCloundinary,
};
