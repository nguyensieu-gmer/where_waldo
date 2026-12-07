const express = require("express");
const app = express();
const userRouter = require("../routes/userRouter");
const request = require("supertest");
const prisma = require("../lib/prisma");

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use("/", userRouter);

beforeEach(async () => {
  await prisma.$transaction([prisma.user.deleteMany()]);
});

afterAll(async () => {
  await prisma.$disconnect();
});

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

  console.log(response.body.users);

  expect(response.body.users).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ name: "Alice" }),
      expect.objectContaining({ name: "Bob" }),
    ]),
  );
});
