import axios from "axios";
import { API_BASE_URL } from "@/utils/constant";

const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    timeout: 10000,
});

const AUTH_EXEMPT_PATHS = [
    "/user/me",
    "/user/login",
    "/user/register",
    "/user/logout",
];

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const requestUrl = error?.config?.url || "";
        const isExempt = AUTH_EXEMPT_PATHS.some((path) =>
            requestUrl.includes(path)
        );

        if (status === 401 && !isExempt && typeof window !== "undefined") {
            window.dispatchEvent(
                new CustomEvent("auth:session-expired", {
                    detail: {
                        message:
                            error.response?.data?.message ||
                            "Your session has expired. Please log in again.",
                    },
                })
            );
        }

        return Promise.reject(error);
    }
);

export default api;
