import { toast } from "sonner";

/**
 * Normalize Axios / network errors into a consistent shape:
 * { message, fieldErrors, isNetworkError }
 */
export const extractApiError = (
    error,
    fallbackMessage = "Something went wrong. Please try again."
) => {
    if (
        !error?.response ||
        error.code === "ECONNABORTED" ||
        error.code === "ERR_NETWORK"
    ) {
        return {
            message:
                "Unable to connect to the server. Please check your connection or make sure the backend is running.",
            fieldErrors: {},
            isNetworkError: true,
        };
    }

    const { status, data } = error.response;
    const fieldErrors = {};

    if (Array.isArray(data?.errors)) {
        for (const item of data.errors) {
            if (item?.field && item?.message && !fieldErrors[item.field]) {
                fieldErrors[item.field] = item.message;
            }
        }
    }

    if (status >= 500) {
        return {
            message:
                data?.message ||
                "Something went wrong on the server. Please try again later.",
            fieldErrors,
            isNetworkError: false,
        };
    }

    return {
        message: data?.message || fallbackMessage,
        fieldErrors,
        isNetworkError: false,
    };
};

/**
 * Extract API error, populate field-level errors (if setter provided), and show toast notification.
 */
export const handleApiError = (
    error,
    setFieldErrors,
    fallbackMessage = "Something went wrong. Please try again."
) => {
    const parsed = extractApiError(error, fallbackMessage);

    if (setFieldErrors && Object.keys(parsed.fieldErrors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, ...parsed.fieldErrors }));
    }

    toast.error(parsed.message);
    return parsed;
};
