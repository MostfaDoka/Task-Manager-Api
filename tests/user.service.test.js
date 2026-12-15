import { test, expect, vi ,beforeEach} from "vitest";
import prisma from "../src/config/prisma.js";
import { getUser } from "../src/services/user.service.js";

vi.mock("../src/config/prisma.js", () => ({
  default: {
    user: {
      findUnique: vi.fn(),
    },
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});

test("should return user", async () => {
  const fakeUser = {
    id: 1,
    name: "Ahmed",
    email: "ahmed@test.com",
  };

  prisma.user.findUnique.mockResolvedValue(fakeUser);

  const user = await getUser(1);

  expect(user).toEqual(fakeUser);

  expect(prisma.user.findUnique).toHaveBeenCalledWith({
    where: { id: 1 },
  });
});

test("user not found", async () => {
  prisma.user.findUnique.mockResolvedValue(null);

  const user = await getUser(1);

  expect(user).toEqual(null);
});

test("should throw error when database fails", async () => {
  prisma.user.findUnique.mockRejectedValue(
    new Error("Database connection failed"),
  );

  await expect(getUser(1)).rejects.toThrow("Database connection failed");
});

test("aaaaaaaaa", async () => {
    prisma.user.findUnique.mockResolvedValueOnce({id:1,name: "Ahmed",email: "ahmed@test.com"});
    prisma.user.findUnique.mockResolvedValueOnce(null);
    const user1 = await getUser(1);
    const user2 = await getUser(3);
    expect(user1).toEqual({id:1,name: "Ahmed",email: "ahmed@test.com"})
    expect(user2).toEqual(null)
});
