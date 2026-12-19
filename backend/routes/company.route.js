import express from "express";
import isAuthenticated, { authorizeRoles } from "../middlewares/isAuthenticated.js";
import {
    getCompany,
    getCompanyById,
    registerCompany,
    updateCompany,
} from "../controllers/company.controller.js";
import { uploadImage } from "../middlewares/multer.js";

const router = express.Router();

router.post("/register", isAuthenticated, authorizeRoles("recruiter", "admin"), registerCompany);
router.get("/get", isAuthenticated, authorizeRoles("recruiter", "admin"), getCompany);
router.get("/get/:id", isAuthenticated, authorizeRoles("recruiter", "admin"), getCompanyById);
router.put("/update/:id", isAuthenticated, authorizeRoles("recruiter", "admin"), uploadImage, updateCompany);

export default router;
