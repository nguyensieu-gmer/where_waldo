const express = require("express");
const app = express();
const userRouter = require("../../routes/userRouter");
const request = require("supertest");
const prisma = require("../../lib/prisma");
const jwt = require("jsonwebtoken");

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use("/", userRouter);

beforeEach(async () => {
  await prisma.$transaction([prisma.user.deleteMany()]);
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("testing get request", () => {
  test("GET / should return all users", async () => {
    // Arange create date
    await prisma.user.createMany({
      data: [{ name: "Alice" }, { name: "Bob" }],
    });

    // Act: send a request
    const response = await request(app).get("/");

    // Assert the response
    expect(response.status).toBe(200);
    expect(response.headers["content-type"]).toMatch(/json/);

    expect(response.body.success).toBe(true);
    expect(response.body.users).toHaveLength(2);

    expect(response.body.users).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ name: "Alice" }),
        expect.objectContaining({ name: "Bob" }),
      ]),
    );
  });
});

describe("testing post request", () => {
  test("Should create new user and return jwt", async () => {
    // create user successful
    const response = await request(app).post("/").send({ name: "Bao Anh" });

    expect(response.statusCode).toBe(200);
    expect(response.body.user).toEqual(
      expect.objectContaining({ name: "Bao Anh" }),
    );

    // verify jwt
    const decoded = await jwt.verify(
      response.body.token,
      process.env.JWT_SECRET,
    );
    expect(decoded.name).toBe("Bao Anh");
  });
});
