import express from "express";
import cors from "cors";
import "dotenv/config";

import trackRoute from "./routes/trackRoute.js";
import authRoute from "./routes/authRoute.js";
// import graphRoute from "./routes/graphRoute.js";
// import deptsRoute from "./routes/deptsRoute.js";
// import profileRoute from "./routes/profileRoute.js";

import { pool } from "./config/db.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { logger } from "./middleware/logger.js";
import { requireJsonContentType } from "./middleware/requireJsonContentType.js";

const jwtSecret = process.env.JWT_SECRET;

if (
    !jwtSecret ||
    jwtSecret.trim().length < 32 ||
    jwtSecret.trim().toLowerCase() === "replace_with_a_long_random_secret"
) {
    console.error(
        "Invalid JWT_SECRET. Please configure a private, randomly generated secret of at least 32 characters."
    );
    process.exit(1);
}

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

app.use("/auth", authRoute);
app.use("/track", trackRoute);
// app.use("/graph", graphRoute);
// app.use("/depts", deptsRoute);
// app.use("/profile", profileRoute);

app.use((req, res) => {
    res.status(404).json({error: "Route not found"});
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

async function startServer() {
    try {
        const connection = await pool.getConnection();

        connection.release();
    } catch (err) {
        console.error(
            "Unable to connect to MySQL. Check that MySQL is running and the database configuration is correct."
        );

        if (err.code) {
            console.error(`Database error code: ${err.code}`);
        }

        process.exitCode = 1;
        return;
    }

    app.listen(PORT, () => {
        console.log(`server is running on port ${PORT}`);
    });
}

startServer();