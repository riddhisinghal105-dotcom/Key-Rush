import { redis } from "./redis.js";

await redis.zadd("lb:test", 100, "alice");
await redis.zadd("lb:test", 150, "bob");
console.log(await redis.zrevrange("lb:test", 0, -1, "WITHSCORES"));
await redis.del("lb:test");
redis.disconnect();