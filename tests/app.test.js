import { describe, test, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("API Tests", () => {
  test("GET / should return API status", async () => {
    const response = await request(app).get("/");

    expect(response.status).toBe(200);
    expect(response.body.status).toBe("success");
  });
});