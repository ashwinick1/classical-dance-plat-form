
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "/api"
).replace(/\/+$/, "");

// Small helper for calling the NestJS API.
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data || {};
    this.code = this.data.code;
  }
}

export async function api(
  path,
  { method = "GET", body, token } = {}
) {
  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  const url = `${API_BASE_URL}${normalizedPath}`;

  let res;

  try {
    const isForm =
      typeof FormData !== "undefined" &&
      body instanceof FormData;

    res = await fetch(url, {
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
        ? isForm
          ? body
          : JSON.stringify(body)
        : undefined,
    });
  } catch (error) {
    throw new ApiError(
      "Cannot connect to the backend. Please check the API URL and server.",
      0,
      { originalError: error.message }
    );
  }

  const responseText = await res.text();

  let data = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText);
    } catch {
      data = { message: responseText };
    }
  }

  if (!res.ok) {
    const message = Array.isArray(data?.message)
      ? data.message.join(". ")
      : data?.message;

    throw new ApiError(
      message || `Request failed with status ${res.status}`,
      res.status,
      data
    );
  }

  return data;
}
