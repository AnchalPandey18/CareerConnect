import express from "express";
import {
    getMe,
    getResume,
    login,
    logout,
    register,
    updateProfile,
} from "../controllers/user.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";
import { uploadImage, uploadResume } from "../middlewares/multer.js";

const router = express.Router();

router.post("/register", uploadImage, register);
router.post("/login", login);
router.get("/logout", logout);
router.get("/me", isAuthenticated, getMe);
router.post("/profile/update", isAuthenticated, uploadResume, updateProfile);
router.get("/resume/:userId", isAuthenticated, getResume);

export default router;
