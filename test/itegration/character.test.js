const express = require("express");
const app = express();
const request = require("supertest");
const characterRouter = require("../../routes/characterRouter");
const prisma = require("../../lib/prisma");
const fileUpload = require("../../lib/fileUpload");

jest.mock("../../lib/fileUpload", () => {
  const actual = jest.requireActual("../../lib/fileUpload");
  return {
    ...actual,
    uploadToCloundinary: jest.fn(),
    deleteFromCloundinary: jest.fn(),
  };
});

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use("/", characterRouter);

beforeEach(async () => {
  await prisma.$transaction([
    prisma.character.deleteMany(),
    prisma.image.deleteMany(),
  ]);
});

afterEach(async () => {
  await prisma.$disconnect();
});

describe("Testing get request", () => {
  test("Getting all character", async () => {
    // arrange
    const img = await prisma.image.create({
      data: {
        name: "lala",
        height: 100,
        width: 100,
        url: "abc",
        public_id: "abc",
        resource_type: "abc",
      },
    });

    const char = await prisma.character.create({
      data: {
        name: "lala1",
        url: "abc",
        public_id: "abc",
        resource_type: "abc",
        positionX: 1,
        positionY: 1,
        imageId: img.id,
      },
    });

    // act
    const response = await request(app).get("/");

    // assert
    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Find character successful");
    expect(response.body.characters).toEqual(
      expect.arrayContaining([expect.objectContaining(char)]),
    );
  });
});
