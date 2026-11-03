export function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    console.error("Request error:", {
        message: err.message,
        name: err.name,
        code: err.code,
        type: err.type,
        stack: err.stack
    });

    const status =
        Number.isInteger(err.status) && err.status >= 400 && err.status <= 599
            ? err.status
            : 500;

    let message = "Internal server error.";

    if (err.type === "entity.parse.failed") {
        message = "Invalid JSON request body.";
    } else if (status < 500) {
        message = "Request could not be processed.";
    }

    return res.status(status).json({ error: message });
}
