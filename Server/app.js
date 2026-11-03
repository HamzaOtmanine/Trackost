import express from "express";
import cors from "cors";

import { createTrackRoute } from "./routes/trackRoute.js";
import { createAuthRoute } from "./routes/authRoute.js";
// import { createGraphRoute } from "./routes/graphRoute.js";
// import { createDeptsRoute } from "./routes/deptsRoute.js";
// import { createProfileRoute } from "./routes/profileRoute.js";

import { errorHandler } from "./middleware/errorHandler.js";
import { logger } from "./middleware/logger.js";
import { requireJsonContentType } from "./middleware/requireJsonContentType.js";

export function createApp(pool) {

    const app = express();

    const localOrigins = [
        "http://localhost:5173",
        "http://localhost:6007"
    ];

    const allowedOrigins = process.env.NODE_ENV === "production"
        ? [process.env.CLIENT_ORIGIN].filter(Boolean)
        : localOrigins;
    
    app.use(cors({
        origin: allowedOrigins,
        credentials: true
    }));

    app.use(express.json());
    app.use(logger);
    app.use(requireJsonContentType);
    
    app.use("/auth", createAuthRoute(pool));
    app.use("/track", createTrackRoute(pool));
    // app.use("/graph", createGraphRoute);
    // app.use("/depts", createDeptsRoute);
    // app.use("/profile", createProfileRoute);

    app.use((req, res) => {
        res.status(404).json({error: "Route not found"});
    });

    app.use(errorHandler);

    return app;
}