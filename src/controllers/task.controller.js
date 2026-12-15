import prisma from "../config/prisma.js";
import AppError from "../utils/appError.js";
import { z } from "zod";
import { deleteUserCache, getCache, setCache} from "../services/cache.service.js";

const CreateSchema = z.object({
  title: z.string().trim().min(2),
  description: z.string().trim().optional(),
  status: z.preprocess(
    (value) =>
      typeof value === "string" ? value.toUpperCase() : value,
    z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).default("PENDING")
  ),

  priority: z.preprocess(
    (value) =>
      typeof value === "string" ? value.toUpperCase() : value,
    z.enum(["LOW", "MEDIUM", "HIGH"]).default("MEDIUM")
  ),
  dueDate: z.coerce.date().optional(),
});

const UpdateSchema = CreateSchema.omit({})
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

const filterSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  sort: z.enum(["desc","asc"]).default("desc"),
  search: z.string().trim().optional(),
  status: z.preprocess(
    (value) =>
      typeof value === "string" ? value.toUpperCase() : value,
    z.enum(["PENDING", "IN_PROGRESS", "COMPLETED"]).optional()
  ),

  priority: z.preprocess(
    (value) =>
      typeof value === "string" ? value.toUpperCase() : value,
    z.enum(["LOW", "MEDIUM", "HIGH"]).optional()
  ),
});


export const getAllTask = async (req, res, next) => {
  try {
    const validation = filterSchema.safeParse(req.query)
    if(!validation.success){
      return next(new AppError(validation.error.issues.map((issue) => issue.message).join(", "), 400));
    }
    const { id: userId } = req.user;
    const {search,sort,page,limit,status , priority} = validation.data;
    const skip = (page - 1) * limit;
    const cacheKey = `tasks:${userId}:${JSON.stringify({
      page,
      limit,
      sort,
      search,
      status,
      priority,
    })}`;

    const cachedTasks = await getCache(cacheKey);
    if (cachedTasks) {
      return res.status(200).json({
        status: "success",
        source: "cache",
        ...cachedTasks,
      });
    }

    const where = {
      userId: req.user.id,
      ...(status && { status }),
      ...(priority && { priority }),
      ...(search && {
      title: {
          contains: search,
          mode: "insensitive",
        },
      }),
    };
    const [tasks, totalTasks] = await Promise.all([
      prisma.task.findMany({
        where: where,
        orderBy:{
          createdAt: sort,
        },
        skip,
        take: limit,
      }),

      prisma.task.count({
        where: where,
      }),
    ]);
    const totalPages = Math.ceil(totalTasks / limit);
     const responseData = {
      results: tasks.length,
      pagination: {
        currentPage: page,
        limit,
        totalTasks,
        totalPages,
      },
      data: { tasks },
    };

    await setCache(userId, cacheKey, responseData, 60);

    res.status(200).json({
      status: "success",
      source: "database",
      ...responseData
    });
  } catch (err) {
    next(err)
  }
};

export const getTask = async (req, res, next) => {
  try {
    const task = await prisma.task.findUnique({
      where: {
        id: Number(req.params.id),
        userId: req.user.id,
      },
    });
    if (!task) {
      return next(new AppError("Task not found", 404));
    }
    res.status(200).json({ status: "success", data: { task } });
  } catch (err) {
    next(err)
  }
};

export const addTask = async (req, res, next) => {
  try {
    const validation = CreateSchema.safeParse(req.body);
    if (!validation.success) {
      return next(new AppError(validation.error.issues.map((issue) => issue.message).join(", "), 400));
    }

    const { title, description, status, priority, dueDate } = validation.data;
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
      return next(new AppError("login to add task", 400));
    }
    const { id: userId } = req.user;
    const task = await prisma.task.create({
      data: {
        title,
        description,
        status,
        priority,
        dueDate,
        userId: req.user.id,
      },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        dueDate: true,
        createdAt: true,
      },
    });
    await deleteUserCache(userId);
    res.status(201).json({ status: "success", data: { task } });
  } catch (err) {
    next(err)
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const validation = UpdateSchema.safeParse(req.body);

    if (!validation.success) {
      return next(new AppError(validation.error.issues.map((issue) => issue.message).join(", "), 400));
    }
    const { id: userId } = req.user;
    const task = await prisma.task.update({
      where: {
        id: Number(req.params.id),
        userId: req.user.id,
      },
      data: validation.data,
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        priority: true,
        dueDate: true,
        createdAt: true,
      },
    });
    await deleteUserCache(userId);
    res.status(200).json({ status: "success", data: { task } });
  } catch (err) {
    next(err)
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const task = await prisma.task.delete({ where: { id: Number(req.params.id), userId: req.user.id }});
    const { id: userId } = req.user;
    await deleteUserCache(userId);
    res.status(200).json({
      status: "success",
      message: "Task deleted successfully",
      data: { task },
    });
  } catch (err) {
    next(err)
  }
};
