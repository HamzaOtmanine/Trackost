import { Router } from "express";
import { register, login } from "../controllers/authController.js";
import { loginLimiter, signupLimiter } from "../middleware/authLimiters.js";

const router = Router();

router.post("/signup", signupLimiter, register);
router.post("/login", loginLimiter, login);

export default router;