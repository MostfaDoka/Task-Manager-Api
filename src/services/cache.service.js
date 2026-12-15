import redisClient from "../config/redis.js";

export const getCache = async (key) => {
  try {
    const data = await redisClient.get(key);

    if (!data) return null;

    return JSON.parse(data);
  } catch (err) {
    console.error("Redis Get Error:", err.message);
    return null;
  }
};

export const setCache = async (userId, key, data, expiration = 60) => {
  try {
    const keysSet = `tasks:${userId}:keys`;

    await redisClient
        .multi()
        .set(key, JSON.stringify(data), { EX: expiration })
        .sAdd(keysSet, key)
        .expire(keysSet, expiration)
        .exec();
  } catch (err) {
    console.error("Redis Set Error:", err.message);
  }
};

export const deleteUserCache = async (userId) => {
  try {
    const keysSet = `tasks:${userId}:keys`;
    const keys = await redisClient.sMembers(keysSet);

    if (keys.length > 0) {
      await redisClient.del([...keys, keysSet]);
    }
  } catch (err) {
    console.error("Redis Delete Error:", err.message);
  }
};