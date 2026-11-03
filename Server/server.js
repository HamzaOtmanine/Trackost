import "dotenv/config";

import { createApp } from "./app.js";
import { pool } from "./config/db.js";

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

if (process.env.NODE_ENV === "production" && !process.env.CLIENT_ORIGIN) {
    console.error("CLIENT_ORIGIN must be configured in production.");
    process.exit(1);
}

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

    const app = createApp(pool);

    app.listen(PORT, () => {
        console.log(`server is running on port ${PORT}`);
    });
}

startServer();