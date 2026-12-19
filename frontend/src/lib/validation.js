export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const ALLOWED_RESUME_TYPES = ["application/pdf"];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_CHARS_REGEX = /^[+]?[\d\s\-()]+$/;

export const validateFullName = (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return "Full name is required.";
    if (trimmed.length < 2) return "Full name must be at least 2 characters.";
    if (trimmed.length > 120) return "Full name must not exceed 120 characters.";
    return "";
};

export const validateEmail = (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return "Email is required.";
    if (!EMAIL_REGEX.test(trimmed)) return "Please enter a valid email address.";
    return "";
};

export const validatePhone = (value) => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return "Phone number is required.";
    if (!PHONE_CHARS_REGEX.test(trimmed)) {
        return "Phone number can only contain digits, spaces, dashes, parentheses, and an optional leading +.";
    }
    const digits = trimmed.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 15) {
        return "Phone number must contain between 10 and 15 digits.";
    }
    return "";
};

export const validatePassword = (value) => {
    const str = String(value || "");
    if (!str) return "Password is required.";
    if (str.length < 8) return "Password must be at least 8 characters long.";
    if (str.length > 100) return "Password must not exceed 100 characters.";
    if (
        !/[A-Z]/.test(str) ||
        !/[a-z]/.test(str) ||
        !/[0-9]/.test(str) ||
        !/[^A-Za-z0-9]/.test(str)
    ) {
        return "Password must include uppercase, lowercase, a number, and a special character.";
    }
    return "";
};

export const validateRole = (value, allowedRoles = ["student", "recruiter"]) => {
    const trimmed = String(value || "").trim().toLowerCase();
    if (!trimmed) return "Please select a role.";
    if (!allowedRoles.includes(trimmed)) return "Please select a valid role.";
    return "";
};

export const validateFile = (
    file,
    { allowedTypes, typeErrorMessage, maxSize = MAX_FILE_SIZE }
) => {
    if (!file) return "";
    if (!allowedTypes.includes(file.type)) {
        return typeErrorMessage;
    }
    if (file.size > maxSize) {
        return "File size exceeds the 5 MB limit.";
    }
    return "";
};

export const validateSignupForm = (input) => {
    const errors = {};
    const fullnameErr = validateFullName(input.fullname);
    if (fullnameErr) errors.fullname = fullnameErr;

    const emailErr = validateEmail(input.email);
    if (emailErr) errors.email = emailErr;

    const phoneErr = validatePhone(input.phoneNumber);
    if (phoneErr) errors.phoneNumber = phoneErr;

    const passwordErr = validatePassword(input.password);
    if (passwordErr) errors.password = passwordErr;

    const roleErr = validateRole(input.role, ["student", "recruiter"]);
    if (roleErr) errors.role = roleErr;

    if (input.file) {
        const fileErr = validateFile(input.file, {
            allowedTypes: ALLOWED_IMAGE_TYPES,
            typeErrorMessage: "Only JPEG, PNG, and WebP images are allowed.",
        });
        if (fileErr) errors.file = fileErr;
    }

    return errors;
};

export const validateLoginForm = (input) => {
    const errors = {};
    const emailErr = validateEmail(input.email);
    if (emailErr) errors.email = emailErr;

    if (!String(input.password || "")) {
        errors.password = "Password is required.";
    }

    const roleErr = validateRole(input.role, ["student", "recruiter", "admin"]);
    if (roleErr) errors.role = roleErr;

    return errors;
};

export const validateProfileForm = (input) => {
    const errors = {};
    const fullnameErr = validateFullName(input.fullname);
    if (fullnameErr) errors.fullname = fullnameErr;

    const emailErr = validateEmail(input.email);
    if (emailErr) errors.email = emailErr;

    const phoneErr = validatePhone(input.phoneNumber);
    if (phoneErr) errors.phoneNumber = phoneErr;

    if (input.bio && input.bio.length > 1000) {
        errors.bio = "Bio must not exceed 1000 characters.";
    }

    if (input.file instanceof File) {
        const fileErr = validateFile(input.file, {
            allowedTypes: ALLOWED_RESUME_TYPES,
            typeErrorMessage: "Only PDF files are allowed for resumes.",
        });
        if (fileErr) errors.file = fileErr;
    }

    return errors;
};

export const validateCompanySetupForm = (input) => {
    const errors = {};
    const name = String(input.name || "").trim();
    if (!name) {
        errors.name = "Company name is required.";
    } else if (name.length < 2) {
        errors.name = "Company name must be at least 2 characters.";
    } else if (name.length > 150) {
        errors.name = "Company name must not exceed 150 characters.";
    }

    const website = String(input.website || "").trim();
    if (website && !/^https?:\/\/.+\..+/i.test(website)) {
        errors.website = "Please enter a valid website URL (starting with http:// or https://).";
    }

    if (input.file instanceof File) {
        const fileErr = validateFile(input.file, {
            allowedTypes: ALLOWED_IMAGE_TYPES,
            typeErrorMessage: "Only JPEG, PNG, and WebP images are allowed.",
        });
        if (fileErr) errors.file = fileErr;
    }

    return errors;
};

export const validatePostJobForm = (input) => {
    const errors = {};
    const title = String(input.title || "").trim();
    if (!title) errors.title = "Job title is required.";
    else if (title.length < 3) errors.title = "Job title must be at least 3 characters.";

    const description = String(input.description || "").trim();
    if (!description) errors.description = "Job description is required.";
    else if (description.length < 10) errors.description = "Description must be at least 10 characters.";

    if (input.salary === "" || input.salary === null || input.salary === undefined) {
        errors.salary = "Salary is required.";
    } else if (Number.isNaN(Number(input.salary)) || Number(input.salary) < 0) {
        errors.salary = "Salary must be a non-negative number.";
    }

    const location = String(input.location || "").trim();
    if (!location) errors.location = "Location is required.";
    else if (location.length < 2) errors.location = "Location must be at least 2 characters.";

    const jobType = String(input.jobType || "").trim();
    if (!jobType) errors.jobType = "Job type is required.";
    else if (jobType.length < 2) errors.jobType = "Job type must be at least 2 characters.";

    if (input.experience === "" || input.experience === null || input.experience === undefined) {
        errors.experience = "Experience level is required.";
    } else if (!Number.isInteger(Number(input.experience)) || Number(input.experience) < 0) {
        errors.experience = "Experience must be a whole number of 0 or greater.";
    }

    if (input.position === "" || input.position === null || input.position === undefined) {
        errors.position = "Number of positions is required.";
    } else if (!Number.isInteger(Number(input.position)) || Number(input.position) < 1) {
        errors.position = "Number of positions must be at least 1.";
    }

    if (!input.companyId) {
        errors.companyId = "Please select a company.";
    }

    return errors;
};
