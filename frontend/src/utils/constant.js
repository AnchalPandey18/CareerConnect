const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:3000/api/v1";

export const API_BASE_URL = API_BASE;
export const USER_API_END_POINT = `${API_BASE}/user`;
export const JOB_API_END_POINT = `${API_BASE}/job`;
export const APPLICATION_API_END_POINT = `${API_BASE}/application`;
export const COMPANY_API_END_POINT = `${API_BASE}/company`;
export const ANALYTICS_API_END_POINT = `${API_BASE}/analytics`;
