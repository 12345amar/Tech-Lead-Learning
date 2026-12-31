const { getRedis } = require("../config/redis");
const { logger } = require("../middleware/requestLogger");

const cacheTtlSeconds = Number(process.env.CACHE_TTL_SECONDS || 300);

// In-memory demo repository. Replace with a database repository for persistence.
const users = new Map([
  ["1", { id: "1", name: "Amar Singh", email: "amar@example.com" }],
  ["2", { id: "2", name: "Alex Carter", email: "alex@example.com" }],
  ["3", { id: "3", name: "Taylor Morgan", email: "taylor@example.com" }],
  ["4", { id: "4", name: "Jordan Lee", email: "jordan@example.com" }],
  ["5", { id: "5", name: "Sam Rivera", email: "sam@example.com" }]
]);

const userCacheKey = (id) => `user:${id}`;

async function findById(id) {
  const redis = getRedis();
  const key = userCacheKey(id);

  if (redis) {
    try {
      const cached = await redis.get(key);
      if (cached) {
        logger.debug({ userId: id, cache: "hit" }, "User cache hit");
        return { user: JSON.parse(cached), cache: "HIT" };
      }
    } catch (error) {
      logger.warn({ err: error, userId: id }, "Redis read failed; using repository");
    }
  }

  const user = users.get(id) || null;

  if (user && redis) {
    try {
      await redis.set(key, JSON.stringify(user), { EX: cacheTtlSeconds });
    } catch (error) {
      logger.warn({ err: error, userId: id }, "Redis write failed");
    }
  }

  return { user, cache: "MISS" };
}

async function list({ page, limit }) {
  const allUsers = Array.from(users.values());
  const total = allUsers.length;
  const offset = (page - 1) * limit;
  return {
    data: allUsers.slice(offset, offset + limit),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

async function update(id, updates) {
  const current = users.get(id);
  if (!current) return null;

  const updated = { ...current, ...updates, id };
  users.set(id, updated);

  const redis = getRedis();
  if (redis) {
    try {
      await redis.del(userCacheKey(id));
    } catch (error) {
      logger.warn({ err: error, userId: id }, "Cache invalidation failed");
    }
  }

  return updated;
}

module.exports = { findById, list, update };