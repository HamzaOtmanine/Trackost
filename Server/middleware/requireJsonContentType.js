export function requireJsonContentType(req, res, next) {
    if (["POST", "PUT", "DELETE"].includes(req.method)) {
        const contentType = req.headers["content-type"];
        const mediaType = contentType?.split(";")[0].trim().toLowerCase();

        if (mediaType !== "application/json") {
            return res.sendStatus(415);
        }
    }

    next();
}