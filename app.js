const express = require("express");
const app = express();
const cors = require("cors");

const userRouter = require("./routes/userRouter");
const imageRouter = require("./routes/imageRouter");
const characterRouter = require("./routes/characterRouter");

app.use(
  cors({
    origin: [process.env.CLIENT_URL, "http://localhost:5173"],
    credentials: true,
  }),
);

// trust first proxy
app.set("trust proxy", 1);

// turn off strict mode
app.set("strict routing", false);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/api/user", userRouter);
app.use("/api/image", imageRouter);
app.use("/api/character", characterRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, (err) => {
  if (err) {
    console.log(err);
  }
  console.log(`App listening on localhost:${PORT}`);
});
