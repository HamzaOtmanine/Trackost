import bcrypt from "bcrypt";
import validator from "validator";
import { asyncHandler } from "../middleware/asyncHandler.js";
import jwt from "jsonwebtoken";

const dummyPasswordHash = await bcrypt.hash("trackost-dummy-password", 10);

// VALIDATION
function isPlainObject(value) {
    return (
        value !== null &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        (
            Object.getPrototypeOf(value) === Object.prototype ||
            Object.getPrototypeOf(value) === null
        )
    );
}

// TOKEN TIME
const tokenExpiration = "3h";

// PASSWORD FUNCTIONS
async function hashPassword (password, saltRounds) {
    const hash = await bcrypt.hash(password, saltRounds);
    return hash;
};
async function comparePassword (password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
};


export function createAuthController(pool) {
// REGISTER
const register = asyncHandler(async (req, res) => {
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Request body must be a JSON object.");
    }

    const { user_email, user_fullname, user_password } = req.body;

    if (typeof user_fullname !== "string" || user_fullname.trim().length === 0) {
        return res.status(400).json("Please provide Proper Fullname");
    }

    if (typeof user_password !== "string" || user_password.length === 0) {
        return res.status(400).json("Please provide a Password");
    }

    if (typeof user_email !== "string" || user_email.trim().length === 0) {
        return res.status(400).json("Please provide Proper Email");
    }

    const cleanFullName = user_fullname.trim();
    const cleanEmail = user_email.trim().toLowerCase();

    if (!validator.isEmail(cleanEmail)) {
        return res.status(400).json("Please provide Proper Email");
    }

    const [rows] = await pool.query(
        "SELECT * FROM trackost_users WHERE user_email = ?",
        [cleanEmail]
    );

    if (rows.length > 0) {
        return res.status(409).json("Email Already Exist");
    }

    const saltRounds = 10;
    const hashedPassword = await hashPassword(user_password, saltRounds);

    let result;

    try {

        const [insertResult] = await pool.query(
            "INSERT INTO trackost_users (user_fullname, user_email, user_password_hash) VALUES (?, ?, ?)",
            [cleanFullName, cleanEmail, hashedPassword]
        );

        result = insertResult;

    } catch (err) {

        if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json("Email Already Exist");
        }

        throw err;


    }

    const token = jwt.sign(
        { id: result.insertId },
        process.env.JWT_SECRET,
        { expiresIn: tokenExpiration }
    );

    res.status(201).json({
        message: "Registration successful",
        token
    });
});


// LOGIN

const login = asyncHandler(async (req, res) => {
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Request body must be a JSON object.");
    }

    const { user_email, user_password } = req.body;

    if (typeof user_password !== "string" || user_password.length === 0) {
        return res.status(400).json("Please provide a Password");
    }

    if (typeof user_email !== "string" || user_email.trim().length === 0) {
        return res.status(400).json("Please provide Proper Email");
    }

    const cleanEmail = user_email.trim().toLowerCase();

    if (!validator.isEmail(cleanEmail)) {
        return res.status(400).json("Please provide Proper Email");
    }

    const [rows] = await pool.query(
        "SELECT * FROM trackost_users WHERE user_email = ?",
        [cleanEmail]
    );

    const user = rows[0];

    const passwordHash = user
        ? user.user_password_hash
        : dummyPasswordHash;

    const isPasswordValide = await comparePassword(
        user_password,
        passwordHash
    );

    if (!user || !isPasswordValide) {
        return res.status(401).json("Invalid email or password.");
    }

    const token = jwt.sign(
        { id: user.user_id },
        process.env.JWT_SECRET,
        { expiresIn: tokenExpiration }
    );

    res.status(200).json({
        message: "Login successful",
        token
    });
});

return {
    register,
    login
};

};