import express from "express";
import cors from "cors";

import trackRoute from "./routes/trackRoute.js";
import authRoute from "./routes/authRoute.js";
// import graphRoute from "./routes/graphRoute.js";
// import deptsRoute from "./routes/deptsRoute.js";
// import profileRoute from "./routes/profileRoute.js";

import { errorHandler } from "./middleware/errorHandler.js";
import { logger } from "./middleware/logger.js";
import { requireJsonContentType } from "./middleware/requireJsonContentType.js";

const app = express();

app.use(cors({
    origin: ["http://localhost:5173", "http://localhost:6007"],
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
app.listen(PORT, () => console.log(`server is running on port ${PORT}`));




