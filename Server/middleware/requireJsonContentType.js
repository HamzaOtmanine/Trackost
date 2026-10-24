export function requireJsonContentType(req, res, next) {
    if (req.method === "POST" || req.method === "PUT") {
        if (!req.headers["content-type"].includes("application/json")) {
            return res.sendStatus(415);
        }
    }
    next();
}