import prisma from "../config/prisma.js";

export const getUser = async (id) => {
  return await prisma.user.findUnique({
    where: { id },
  });
};