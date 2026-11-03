import { rateLimit } from "express-rate-limit";

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    limit: 10, 
    standardHeaders: 'draft-8',
    legacyHeaders: false, 
    statusCode: 429,
    message: 
    {
        "error": "Too many login attempts. Please try again later."
    }
});

const signupLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, 
    limit: 5, 
    standardHeaders: 'draft-8',
    legacyHeaders: false, 
    statusCode: 429,
    message: 
    {
        "error": "Too many signup attempts. Please try again later."
    }
});

export { loginLimiter, signupLimiter };