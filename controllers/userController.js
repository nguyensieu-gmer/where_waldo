const { body, matchedData, validationResult } = require("express-validator");
const jwt = require("jsonwebtoken");
const prisma = require("../lib/prisma");

const validate = [
  body("name").trim().notEmpty().withMessage("Your name are empty"),
];

const jwtExpire = "300d";

const postAddNewUser = [
  validate,
  async (req, res) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
      return res.status(400).json({
        message: "Bad request. Please check your name",
        errors: result.array(),
      });
    }
    let user;
    const { name } = matchedData(req);
    try {
      user = await prisma.user.create({ data: { name } });
    } catch (error) {
      if (error.code === "P2002") {
        return res.status(409).json({
          message: "This name have been used",
        });
      }

      console.error(error);
      return res.status(500).json({ message: "Fail to upload Database" });
    }
    jwt.sign(
      user,
      process.env.JWT_SECRET,
      { expiresIn: jwtExpire },
      (err, token) => {
        if (err) {
          console.error(err);
        }
        res.json({ success: true, token, user });
      },
    );
  },
];

const getAllUser = async (req, res) => {
  const users = await prisma.user.findMany();
  res.json({
    success: true,
    users,
  });
};

module.exports = {
  postAddNewUser,
  getAllUser,
};
