
const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();

// Use localhost automatically during development.
// Production must explicitly configure its backend URL.
const API_BASE_URL =
    configuredApiUrl ||
    (import.meta.env.DEV ? "http://localhost:3000" : "");

if (!API_BASE_URL) {
    throw new Error(
        "VITE_API_BASE_URL is not configured. Set it in your production environment."
    );
}

export class ApiError extends Error {
    constructor(message, status = null, data = null) {
        super(message);

        this.name = "ApiError";
        this.status = status;
        this.data = data;
    }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

function getErrorMessage(data, status) {
    if (typeof data === "string" && data.trim()) {
        return data;
    }

    if (typeof data?.error === "string") {
        return data.error;
    }

    if (typeof data?.message === "string") {
        return data.message;
    }

    return `Request failed with status ${status}.`;
}

async function readResponse(response) {
    if (response.status === 204) {
        return null;
    }

    const text = await response.text();

    if (!text) {
        return null;
    }

    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
        try {
            return JSON.parse(text);
        } catch {
            return text;
        }
    }

    return text;
}

export async function apiRequest(
    path,
    {
        method = "GET",
        body,
        authenticated = false,
        headers = {},
        signal
    } = {}
) {
    const requestHeaders = new Headers(headers);

    if (body !== undefined && !requestHeaders.has("Content-Type")) {
        requestHeaders.set("Content-Type", "application/json");
    }

    if (authenticated) {
        const token = localStorage.getItem("token");

        if (token) {
            requestHeaders.set("Authorization", `Bearer ${token}`);
        }
    }

    const baseUrl = API_BASE_URL.replace(/\/+$/, "");
    const endpoint = path.replace(/^\/+/, "");

    let response;

    try {
        response = await fetch(`${baseUrl}/${endpoint}`, {
            method,
            headers: requestHeaders,
            body: body === undefined ? undefined : JSON.stringify(body),
            signal
        });
    } catch (error) {
        if (error.name === "AbortError") {
            throw error;
        }

        const networkError = new ApiError(
            "Unable to connect to the server. Check your connection and try again."
        );

        networkError.cause = error;
        throw networkError;
    }

    const data = await readResponse(response);

    if (!response.ok) {
        if (response.status === 401 && authenticated) {
            unauthorizedHandler?.();
        }

        throw new ApiError(
            getErrorMessage(data, response.status),
            response.status,
            data
        );
    }

    return data;
}
