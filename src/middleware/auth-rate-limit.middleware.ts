import rateLimit from "express-rate-limit";

export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,

  message: {
    error: "Too many authentication requests",
    code: "AUTH_RATE_LIMIT_EXCEEDED",
    details: {},
  },
});