import type { AxiosError } from "axios";

export function getErrorMessage(err: unknown): string {
  const defaultMsg = "Something went wrong.";

  if (!err) return defaultMsg;

  const ax = err as AxiosError<any>;
  const data = ax.response?.data;

  // Backend ApiResponse formatı: { success, message, ... }
  if (data?.message && typeof data.message === "string") return data.message;

  if (ax.message) return ax.message;

  return defaultMsg;
}
