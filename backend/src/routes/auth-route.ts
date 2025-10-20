import express from "express";
import { forgotPassword, getAllusers, getSingleUsaer, login, logout, register, resetPassword, verifyEmail } from "../controllers/auth-contoller";
import { loginValidation, signupValidation } from "../utils/auhenticationSchema";


const router = express.Router();


router.get("/users", getAllusers)
router.get("/:id", getSingleUsaer)
router.post("/register", signupValidation, register)
router.post("/login", loginValidation, login)
router.post("/logout", logout)

router.post("/verify-email", verifyEmail)


router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

// router.get('/check-auth', verifyToken, checkAuth);

export default router