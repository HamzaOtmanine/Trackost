import { Router } from "express";
import { createAuthController } from "../controllers/authController.js";
import { loginLimiter, signupLimiter } from "../middleware/authLimiters.js";

export function createAuthRoute(pool) {

    const router = Router();

    const {
        login,
        register
    } = createAuthController(pool);

    router.post("/signup", signupLimiter, register);
    router.post("/login", loginLimiter, login);

    return router;

}