import { pool } from "../config/db.js";
import bcrypt from "bcrypt";
import validator from "validator";
import { asyncHandler } from "../middleware/asyncHandler.js";
import jwt from "jsonwebtoken";

async function hashPassword (password, saltRounds) {
    const hash = await bcrypt.hash(password, saltRounds);
    return hash;
};
export const register = asyncHandler(async (req, res) => {
    const {user_email, user_fullname, user_password} = req.body;
     
    if (!user_fullname || typeof(user_fullname.trim()) !== "string") {
        return res.status(400).json("Please provide Proper Fullname");
    };
    if (!user_password) {
        return res.status(400).json("Please provide a Password");
    };
    if (!user_email || typeof(user_email.trim()) !== "string") {
        return res.status(400).json("Please provide Proper Email");
    };

    const cleanFullName = user_fullname.trim();
    const cleanEmail = user_email.trim().toLowerCase(); 
    
    if (!validator.isEmail(cleanEmail)) {
    return res.status(400).json("Please provide Proper Email");
    };

    const [rows] = await pool.query("SELECT * FROM trackost_users WHERE user_email = ?", [cleanEmail]);
    if (rows.length > 0) {
        return res.status(409).json("Email Already Exist");
    };
 
    const saltRounds = 10;
    const hashedPassword = await hashPassword(user_password, saltRounds);

    const [result] = await pool.query("INSERT INTO trackost_users (user_fullname, user_email, user_password_hash) VALUES (?, ?, ?)",
        [cleanFullName, cleanEmail, hashedPassword]
    );

    const token = jwt.sign(
    { id: result.insertId },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
);

    res.status(201).json({
        message: "Registration successful",
        token
    }); 
});


//---------------------------------------------------------------------------


async function comparePassword (password, hashedPassword) {
    return await bcrypt.compare(password, hashedPassword);
};
export const login = asyncHandler(async (req, res) => {
    const { user_email, user_password } = req.body;

    if (!user_password) {
        return res.status(400).json("Please provide a Password");
    };
    if (!user_email || typeof(user_email.trim()) !== "string") {
        return res.status(400).json("Please provide Proper Email");
    };

    const cleanEmail = user_email.trim().toLowerCase(); 
    
    if (!validator.isEmail(cleanEmail)) {
    return res.status(400).json("Please provide Proper Email");
    };

    const [rows] = await pool.query("SELECT * FROM trackost_users WHERE user_email = ?", [cleanEmail]);
    if (rows.length === 0) {
        return res.status(404).json("User NOT Found");
    };

    const isPasswordValide = await comparePassword(user_password, rows[0].user_password_hash);
    if (!isPasswordValide) {
        return res.status(401).json("Wrong Password");
    }

    const token = jwt.sign(
        {id: rows[0].user_id},
        process.env.JWT_SECRET,
        { expiresIn: "3h" }
    );

    res.status(200).json({
    message: "Login successful",
    token
});
});    