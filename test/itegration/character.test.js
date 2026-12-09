const express = require("express");
const app = express();
const request = require("supertest");
const characterRouter = require("../../routes/characterRouter");
const prisma = require("../../lib/prisma");
const fileUpload = require("../../lib/fileUpload");
const fs = require("fs/promises");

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

afterAll(async () => {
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

describe("Testing post request", () => {
  test("Testing successful post request", async () => {
    // Arrange
    fileUpload.uploadToCloundinary.mockResolvedValue({
      public_id: "acb",
      resource_type: "acb",
      secure_url: "acb",
    });
    const imgBuffer = Buffer.from("fake img buffer");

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

    // Act
    const response = await request(app)
      .post("/")
      .field({ name: "lala", positionX: 1, positionY: 1, imageId: img.id })
      .attach("image_file", imgBuffer, {
        filename: "test.png",
        contentType: "image/png",
      });

    // Assert
    expect(fileUpload.uploadToCloundinary).toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Adding character successful");

    const files = await fs.readdir("./public/files");
    expect(files.length).toBe(0);
  });

  test("Testing post request without image_file", async () => {
    // Arrange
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

    // Act
    const response = await request(app)
      .post("/")
      .field({ name: "lala", positionX: 1, positionY: 1, imageId: img.id });

    // Assert
    expect(response.status).toBe(400);
    expect(response.body.message).toBe("You need to include an image");
  });

  test("Testing with bad request", async () => {
    // Arrange
    const imgBuffer = Buffer.from("fake img buffer");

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

    // Act
    const response = await request(app)
      .post("/")
      .field({
        name: "",
        positionX: 1000,
        positionY: -1,
        imageId: img.id,
      })
      .attach("image_file", imgBuffer, {
        filename: "test.png",
        contentType: "image/png",
      });
    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Fail for validating");
    expect(response.body.errors.length).toBeGreaterThan(2);
    expect(response.body.errors).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ msg: "Your name can not empty" }),
        expect.objectContaining({
          msg: "Position-X must be a number between 0 and 100",
        }),
        expect.objectContaining({
          msg: "Position-Y must be a number between 0 and 100",
        }),
      ]),
    );

    const files = await fs.readdir("./public/files");
    expect(files.length).toBe(0);
  });

  test("Testing with error at cloud", async () => {
    // Arrange
    fileUpload.uploadToCloundinary.mockRejectedValue();
    const imgBuffer = Buffer.from("fake img buffer");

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

    // Act
    const response = await request(app)
      .post("/")
      .field({ name: "lala", positionX: 1, positionY: 1, imageId: img.id })
      .attach("image_file", imgBuffer, {
        filename: "test.png",
        contentType: "image/png",
      });

    // Assert
    expect(response.status).toBe(500);
    expect(response.body.message).toBe("Fail to upload form");
    expect(fileUpload.deleteFromCloundinary).toHaveBeenCalled();
  });
});
