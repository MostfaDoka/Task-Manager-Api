// import { describe, test, expect, beforeEach, afterAll } from "vitest";
// import request from "supertest";
// import app from "../src/app.js";
// import prisma from "../src/config/prisma.js";
// import bcrypt from "bcrypt";

// describe("User Register", () => {
//   beforeEach(async () => {
//     await prisma.user.deleteMany();
//   });

//   afterAll(async () => {
//     await prisma.$disconnect();
//   });

//   test("should register a new user", async () => {
//     const response = await request(app).post("/api/users/register").send({
//       name: "Ahmed",
//       email: "ahmed@test.com",
//       password: "12345678",
//     });

//     expect(response.status).toBe(201);
//   });

//   test("should reject duplicate email", async () => {
//     const user = {
//       name: "Ahmed",
//       email: "ahmed@test.com",
//       password: "12345678",
//     };

//     await request(app).post("/api/users/register").send(user);

//     const response = await request(app).post("/api/users/register").send(user);

//     expect(response.status).toBe(409);
//   });

//   test("should reject missing name", async () => {
//     const response = await request(app).post("/api/users/register").send({
//       email: "test@test.com",
//       password: "12345678",
//     });

//     expect(response.status).toBe(400);
//   });

//   test("should reject invalid email", async () => {
//     const response = await request(app).post("/api/users/register").send({
//       name: "Ahmed",
//       email: "invalid-email",
//       password: "12345678",
//     });

//     expect(response.status).toBe(400);
//   });

//   test("should reject short password", async () => {
//     const response = await request(app).post("/api/users/register").send({
//       name: "Ahmed",
//       email: "test@test.com",
//       password: "123",
//     });

//     expect(response.status).toBe(400);
//   });

//   test("should hash password and not return it", async () => {
//   const user = {
//     name: "Ahmed",
//     email: "security@test.com",
//     password: "12345678",
//   };

//   const response = await request(app)
//     .post("/api/users/register")
//     .send(user);

//   // Password should not appear in response
//   expect(JSON.stringify(response.body)).not.toContain("password");

//   // Get user from database
//   const savedUser = await prisma.user.findUnique({
//     where: { email: user.email },
//   });

//   // Password should be hashed
//   expect(savedUser.password).not.toBe(user.password);

//   // Verify the hash
//   const isMatch = await bcrypt.compare(
//     user.password,
//     savedUser.password
//   );

//   expect(isMatch).toBe(true);
// });
// });

// const createTestUser = async () => {
//   const hashedPassword = await bcrypt.hash("12345678", 12);

//   return prisma.user.create({
//     data: {
//       name: "Ahmed",
//       email: "login@test.com",
//       password: hashedPassword,
//     },
//   });
// };

// describe("User Login", () => {
//   beforeEach(async () => {
//     await prisma.user.deleteMany();
//   });

//   test("should login with correct credentials", async () => {
//     await createTestUser();

//     const response = await request(app)
//       .post("/api/users/login")
//       .send({
//         email: "login@test.com",
//         password: "12345678",
//       });

//     expect(response.status).toBe(200);
//     expect(response.body.status).toBe("success");
//     expect(response.body.token).toBeDefined();
//   });

//   test("should reject incorrect password", async () => {
//   await createTestUser();

//   const response = await request(app)
//     .post("/api/users/login")
//     .send({
//       email: "login@test.com",
//       password: "wrongpassword",
//     });

//   expect(response.status).toBe(401);
// }); 

// test("should reject unknown email", async () => {
//   const response = await request(app)
//     .post("/api/users/login")
//     .send({
//       email: "unknown@test.com",
//       password: "12345678",
//     });

//   expect(response.status).toBe(401);
// });
// });