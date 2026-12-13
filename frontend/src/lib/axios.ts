import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// Requests go to this app's own origin and are proxied to the API by the
// `rewrites` entry in next.config.ts. That keeps the HTTP-only auth cookies
// first-party, so browsers do not block them as cross-site cookies.
const authApi = axios.create({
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
