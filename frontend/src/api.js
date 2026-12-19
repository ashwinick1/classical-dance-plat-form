
 // Small helper for calling the NestJS API.
// Development: Vite forwards /api to http://localhost:3000.
// Production: Uses the deployed Vercel backend URL.

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.status = status;
    this.data = data || {};
    this.code = this.data.code;
  }
}

export async function api(
  path,
  { method = "GET", body, token } = {}
) {
  let res;

  try {
    const isForm =
      typeof FormData !== "undefined" &&
      body instanceof FormData;

    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body && !isForm
          ? { "Content-Type": "application/json" }
          : {}),
        ...(token
          ? { Authorization: `Bearer ${token}` }
          : {}),
      },
      body: body
        ? (isForm ? body : JSON.stringify(body))
        : undefined,
    });
  } catch {
    throw new ApiError(
      "Cannot reach the server. Please check that the backend is running.",
      0
    );
  }

  let data = null;

  try {
    data = await res.json();
  } catch {
    // Empty response body
  }

  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(". ")
      : data?.message;

    throw new ApiError(
      msg || "Something went wrong. Please try again.",
      res.status,
      data
    );
  }

  return data;
}
