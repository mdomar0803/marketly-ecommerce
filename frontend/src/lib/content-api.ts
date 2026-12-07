import authApi from "@/lib/axios";

const jsonConfig = {
  headers: { "Content-Type": "application/json" },
} as const;

export interface ContactMessageInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContentResponse {
  msg?: string;
  message?: string;
  detail?: string;
}

export async function submitContactMessage(
  input: ContactMessageInput,
): Promise<ContentResponse> {
  const response = await authApi.post<ContentResponse>(
    "/api/contact",
    input,
    jsonConfig,
  );
  return response.data;
}

export async function subscribeNewsletter(
  email: string,
): Promise<ContentResponse> {
  const response = await authApi.post<ContentResponse>(
    "/api/newsletter",
    { email },
    jsonConfig,
  );
  return response.data;
}