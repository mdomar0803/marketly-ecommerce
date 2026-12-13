import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const authApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000",
  withCredentials: true,
  headers: {
    "Content-Type": "application/x-www-form-urlencoded",
  },
});

authApi.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as CustomAxiosRequestConfig;

    const isRefreshCall = originalRequest?.url?.includes(
      "/api/account/refresh",
    );

    // Sign-in/registration failures are real answers from the API (wrong
    // password, duplicate email) — refreshing would replace them with a
    // "missing refresh token" error and hide the actual cause.
    const isCredentialCall =
      originalRequest?.url?.includes("/api/account/login") ||
      originalRequest?.url?.includes("/api/account/register");

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isRefreshCall &&
      !isCredentialCall
    ) {
      originalRequest._retry = true;

      try {
        await authApi.post("/api/account/refresh");

        return authApi(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default authApi;
