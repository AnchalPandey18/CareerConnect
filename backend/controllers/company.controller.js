import getDataUri from "../utils/datauri.js";
import { uploadPublicImage } from "../utils/cloudinary.js";
import { AppError, asyncHandler } from "../utils/AppError.js";
import {
    registerCompanySchema,
    updateCompanySchema,
} from "../validators/company.validator.js";
import {
    createCompany,
    findCompaniesByUserId,
    findCompanyById,
    findCompanyByName,
    updateCompanyById,
} from "../db/queries/company.queries.js";

export const registerCompany = asyncHandler(async (req, res) => {
    const { companyName } = registerCompanySchema.parse(req.body);

    const existing = await findCompanyByName(companyName);
    if (existing) {
        throw new AppError("A company with this name is already registered.", 409);
    }

    const company = await createCompany({
        name: companyName,
        userId: req.id,
    });

    return res.status(201).json({
        success: true,
        message: "Company registered successfully.",
        company,
    });
});

export const getCompany = asyncHandler(async (req, res) => {
    const companies = await findCompaniesByUserId(req.id);
    return res.status(200).json({
        success: true,
        companies,
    });
});

export const getCompanyById = asyncHandler(async (req, res) => {
    const companyId = Number(req.params.id);
    if (!Number.isInteger(companyId) || companyId <= 0) {
        throw new AppError("Invalid company ID.", 400);
    }
    const company = await findCompanyById(companyId);

    if (!company) {
        throw new AppError("Company not found.", 404);
    }

    if (company.userId !== req.id && req.user.role !== "admin") {
        throw new AppError("You do not have permission to view this company.", 403);
    }

    return res.status(200).json({
        success: true,
        company,
    });
});

export const updateCompany = asyncHandler(async (req, res) => {
    const companyId = Number(req.params.id);
    if (!Number.isInteger(companyId) || companyId <= 0) {
        throw new AppError("Invalid company ID.", 400);
    }
    const existing = await findCompanyById(companyId);

    if (!existing) {
        throw new AppError("Company not found.", 404);
    }
    if (existing.userId !== req.id && req.user.role !== "admin") {
        throw new AppError("You do not have permission to update this company.", 403);
    }

    const parsed = updateCompanySchema.parse(req.body);

    let logoUrl;
    let logoPublicId;
    if (req.file) {
        const fileUri = getDataUri(req.file);
        const uploaded = await uploadPublicImage(fileUri.content, "job-portal/logos");
        logoUrl = uploaded.url;
        logoPublicId = uploaded.publicId;
    }

    const company = await updateCompanyById(companyId, {
        name: parsed.name,
        description: parsed.description,
        website: parsed.website,
        location: parsed.location,
        logoUrl,
        logoPublicId,
    });

    return res.status(200).json({
        success: true,
        message: "Company information updated.",
        company,
    });
});
