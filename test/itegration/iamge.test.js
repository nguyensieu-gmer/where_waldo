const express = require("express");
const app = express();
const request = require("supertest");
const prisma = require("../../lib/prisma");
const imageRouter = require("../../routes/imageRouter");
const fs = require("fs/promises");
const uploadFile = require("../../lib/fileUpload");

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

app.use("/", imageRouter);

beforeEach(async () => {
  await prisma.image.deleteMany();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe("Testing get iamge request", () => {
  test("should return all iamge", async () => {
    await prisma.image.createMany({
      data: {
        name: "Kiki",
        height: 10,
        width: 10,
        url: "abc",
        public_id: "abc",
        resource_type: "abc",
      },
    });

    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Get all image");
    expect(response.body.images).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: "Kiki",
          height: 10,
          width: 10,
          url: "abc",
          public_id: "abc",
          resource_type: "abc",
        }),
      ]),
    );
  });
});

describe("Testing post request to create new image", () => {
  test("Creating new image", async () => {
    uploadFile.uploadToCloundinary.mockResolvedValue({
      height: 10,
      width: 10,
      public_id: "abc",
      resource_type: "abc",
      secure_url: "abc",
    });

    const imageBuffer = Buffer.from("fake testing image");
    const response = await request(app)
      .post("/")
      .field("name", "test image")
      .attach("image_file", imageBuffer, {
        filename: "test.png",
        contentType: "image/png",
      });
    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Upload image successful");

    // check clean action
    const files = await fs.readdir("./public/files");
    expect(files.length).toBe(0);
  });

  test("Upload empty name", async () => {
    uploadFile.uploadToCloundinary.mockResolvedValue({
      height: 10,
      width: 10,
      public_id: "abc",
      resource_type: "abc",
      secure_url: "abc",
    });

    const imageBuffer = Buffer.from("fake testing image");
    const response = await request(app)
      .post("/")
      .field("name", "")
      .attach("image_file", imageBuffer, {
        filename: "test.png",
        contentType: "image/png",
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Fail with name");
    expect(response.body.errors.length).toBeGreaterThan(0);

    // check clean action
    const files = await fs.readdir("./public/files");
    expect(files.length).toBe(0);
  });

  test("Testing post request without a image file", async () => {
    uploadFile.uploadToCloundinary.mockResolvedValue({
      height: 10,
      width: 10,
      public_id: "abc",
      resource_type: "abc",
      secure_url: "abc",
    });

    const response = await request(app).post("/").field("name", "lala");

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Fail to load file");
  });

  test("Testing post request with cloud error", async () => {
    uploadFile.uploadToCloundinary.mockRejectedValue();
    const imageBuffer = Buffer.from("fake testing image");
    const response = await request(app)
      .post("/")
      .field("name", "Bao Anh")
      .attach("image_file", imageBuffer, {
        filename: "test.png",
        contentType: "image/png",
      });
    expect(uploadFile.deleteFromCloundinary).toHaveBeenCalledTimes(1);
    expect(response.status).toBe(500);
    expect(response.body.message).toBe("Fail to upload form");
  });
});
