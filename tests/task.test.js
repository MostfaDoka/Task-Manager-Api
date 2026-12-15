import { describe, test, expect, beforeEach, afterAll } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import bcrypt from "bcrypt";
import prisma from "../src/config/prisma.js";
import { getAllTask } from "../src/controllers/task.controller.js";
import { email } from "zod";

// const createTestUserTasks = async () => {
//   const hashedPassword = await bcrypt.hash("12345678", 12);

//   return prisma.user.create({
//     data: {
//       name: "Ahmed",
//       email: "login2@test.com",
//       password: hashedPassword,
//     },
//   });
// };

// describe("Task Authentication", () => {
//   beforeEach(async () => {
//     await prisma.task.deleteMany();
//     await prisma.user.deleteMany();
//   });

//   afterAll(async () => {
//     await prisma.$disconnect();
//   });

//   test("should reject request without token", async () => {
//     const response = await request(app).get("/api/tasks");

//     expect(response.status).toBe(401);
//   });

//   test("should reject invalid token", async () => {
//     const response = await request(app)
//       .get("/api/tasks")
//       .set("Authorization", "Bearer invalid-token");

//     expect(response.status).toBe(401);
//   });

//   // test("should allow access with valid token", async () => {
//   //   const user = await createTestUserTasks();

//   //   const loginResponse = await request(app).post("/api/users/login").send({
//   //     email: user.email,
//   //     password: "12345678",
//   //   });

//   //   const token = loginResponse.body.token;
//   //   const response = await request(app)
//   //     .get("/api/tasks")
//   //     .set("Authorization", `Bearer ${token}`);

//   //   expect(response.status).toBe(200);
//   // });
// });

const createTestUser = async (email) => {
  const hashedPassword = await bcrypt.hash("12345678", 12);

  return prisma.user.create({
    data: {
      name: "Ahmed",
      email,
      password: hashedPassword,
    },
  });
};
// describe("Task Authorization",()=>{
//   beforeEach(async () => {
//     await prisma.task.deleteMany();
//     await prisma.user.deleteMany();
//   });

//   afterAll(async () => {
//     await prisma.$disconnect();
//   });
//   // test("should not allow user to access another user's task", async () => {
//   //   // Create two users
//   //   const userA = await createTestUser("userA@test.com");
//   //   const userB = await createTestUser("userB@test.com");
  
//   //   // Create task for user B
//   //   const task = await prisma.task.create({
//   //     data: {
//   //       title: "User B Task",
//   //       userId: userB.id,
//   //     },
//   //   });
  
//   //   // Login as user A
//   //   const loginResponse = await request(app)
//   //     .post("/api/users/login")
//   //     .send({
//   //       email: userA.email,
//   //       password: "12345678",
//   //     });
  
//   //   const token = loginResponse.body.token;
  
//   //   // Try to access user B task using user A token
//   //   const response = await request(app)
//   //     .get(`/api/tasks/${task.id}`)
//   //     .set("Authorization", `Bearer ${token}`);
  
//   //   expect(response.status).toBe(404);
//   // });

//   test("reject update test", async ()=>{
//     const userA = await createTestUser("userA@test.com");  
//     const userB = await createTestUser("userB@test.com");  
//     const task = await prisma.task.create({
//       data: {
//         title: "User B Task",
//         userId: userB.id,
//       },
//     });
//     const loginResponse = await request(app)
//       .post("/api/users/login")
//       .send({
//         email: userA.email,
//         password: "12345678",
//       });
  
//     const token = loginResponse.body.token;
//     const response = await request(app)
//       .patch(`/api/tasks/${task.id}`)
//       .set("Authorization", `Bearer ${token}`)
//       .send({
//       title: "Updated Task",
//     });
//     expect(response.status).toBe(404);
//   })

//   test("reject delete test",async()=>{
//     const userA = await createTestUser("userA@test.com");  
//     const userB = await createTestUser("userB@test.com");
//     const task = await prisma.task.create({
//       data:{
//         title:"delete task",
//         userId: userB.id
//       }
//     }) 
//     const loginResponse = await request(app)
//       .post("/api/users/login")
//       .send({
//         email: userA.email,
//         password: "12345678",
//       });
//     const token = loginResponse.body.token;
//     const response = await request(app)
//       .delete(`/api/tasks/${task.id}`)
//       .set("Authorization", `Bearer ${token}`);
//     expect(response.status).toBe(404);
//   })

// })

describe("CRUD task",()=>{
    beforeEach(async()=>{
    await prisma.task.deleteMany();
    await prisma.user.deleteMany();
    })
    afterAll(async () => {
    await prisma.$disconnect();
  });
  test("read All task",async()=>{
    const user = await createTestUser("user@gmail.com")
    await prisma.task.createMany({
      data: [
        { title: "hello world", userId: user.id },
        { title: "hi world", userId: user.id },
      ],
    });

    const loginres = await request(app).post("/api/users/login").send({
      email:user.email,
      password:"12345678",
    })
    const token = loginres.body.token;
    const res = await request(app).get("/api/tasks/").set("Authorization", `Bearer ${token}`).send()
    expect(res.status).toBe(200);
    expect(res.body.data.tasks).toHaveLength(2);
  })

  test("read task",async()=>{
    const user = await createTestUser("user@gmail.com")
    const task = await prisma.task.create({
      data:{
        title:"hello world",
        userId:user.id
      }
    })
    const loginres = await request(app).post("/api/users/login").send({
      email:user.email,
      password:"12345678"
    })
    const token = loginres.body.token;
    const res = await request(app).get(`/api/tasks/${task.id}`).set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.task.title).toBe("hello world");
  })

  test("update task",async()=>{
    const user = await createTestUser("user@gmail.com")
    const task = await prisma.task.create({
      data:{
        title:"hello world",
        userId:user.id
      }
    })
    const loginres = await request(app).post("/api/users/login").send({
      email:user.email,
      password:"12345678"
    })
    const token = loginres.body.token;
    const res = await request(app).patch(`/api/tasks/${task.id}`).set("Authorization", `Bearer ${token}`).send({
      title:"aaaaaaa"
    });
    expect(res.status).toBe(200);
    expect(res.body.data.task.title).toBe("aaaaaaa");
  })

  test("delete task",async()=>{
    const user = await createTestUser("user@gmail.com")
    const task = await prisma.task.create({
      data:{
        title:"hello world",
        userId:user.id
      }
    })
    const loginres = await request(app).post("/api/users/login").send({
      email:user.email,
      password:"12345678"
    })
    const token = loginres.body.token;
    const res = await request(app).delete(`/api/tasks/${task.id}`).set("Authorization", `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.task.title).toBe("hello world");
    const deletedTask = await prisma.task.findUnique({
      where: { id: task.id },
    });

    expect(deletedTask).toBeNull();
  })

  test("should reject invalid task data", async () => {
  const user = await createTestUser("validation@test.com");

  const loginres = await request(app)
    .post("/api/users/login")
    .send({
      email: user.email,
      password: "12345678",
    });

  const token = loginres.body.token;

  const res = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "A",
    });

  expect(res.status).toBe(400);
});

test("should reject missing title", async () => {
  const user = await createTestUser("missing@test.com");

  const loginres = await request(app)
    .post("/api/users/login")
    .send({
      email: user.email,
      password: "12345678",
    });

  const token = loginres.body.token;

  const res = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${token}`)
    .send({
      description: "Task without title",
    });

  expect(res.status).toBe(400);
});

test("should reject invalid Priority", async () => {
  const user = await createTestUser("priority@test.com");

  const loginres = await request(app)
    .post("/api/users/login")
    .send({
      email: user.email,
      password: "12345678",
    });

  const token = loginres.body.token;

  const res = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${token}`)
    .send({
      title: "Learn Testing",
      priority: "URGENT"
    });

  expect(res.status).toBe(400);
});
})