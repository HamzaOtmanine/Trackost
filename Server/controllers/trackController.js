import { pool } from "../config/db.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const allowedTypes = new Set(["expense", "income"]);

function isPlainObject(value) {
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
        return false;
    }

    const prototype = Object.getPrototypeOf(value);
    return prototype === Object.prototype || prototype === null;
}

function isPositiveIntegerId(value) {
    if (typeof value === "number") {
        return Number.isInteger(value) && value > 0;
    }

    return typeof value === "string" && /^[0-9]+$/.test(value) && /[1-9]/.test(value);
}

function validateRecord(body, { descriptionKey, priceKey, typeKey, idKey }) {
    if (!isPlainObject(body)) {
        return "Please provide a JSON object.";
    }

    if (idKey && !isPositiveIntegerId(body[idKey])) {
        return `Please provide a valid ${idKey}.`;
    }

    const description = body[descriptionKey];
    if (typeof description !== "string" || description.trim().length === 0) {
        return `Please provide a non-empty ${descriptionKey}.`;
    }

    if (typeof body[priceKey] !== "number" || !Number.isFinite(body[priceKey])) {
        return `Please provide a finite numeric ${priceKey}.`;
    }

    if (!allowedTypes.has(body[typeKey])) {
        return `Please provide a valid ${typeKey}.`;
    }

    return null;
}


//GET
export const getTotalExpense = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const [rows] = await pool.query("SELECT SUM(element_price) AS total FROM trackost_elements WHERE user_id = ? AND element_type = ?",
    [userId, "expense"] );
    const total = Number(rows[0].total || 0);

    res.status(200).json({ total });
});    
export const getTotalIncome = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const [rows] = await pool.query("SELECT SUM(element_price) AS total FROM trackost_elements WHERE user_id = ? AND element_type = ?",
    [userId, "income"] );
    const total = Number(rows[0].total || 0);

    res.status(200).json({ total });
});
export const getAllElements = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const [rows] = await pool.query("SELECT * FROM trackost_elements WHERE user_id = ?", [userId]);

    res.status(200).json({ rows });
})
export const getQuickAddList = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const [rows] = await pool.query("SELECT * FROM trackost_quicks WHERE user_id = ?", [userId]);

    res.status(200).json({ rows })
});

//POST
export const addElement = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const validationError = validateRecord(req.body, {
        descriptionKey: "element_desc",
        priceKey: "element_price",
        typeKey: "element_type"
    });
    if (validationError) {
        return res.status(400).json(validationError);
    }

    const {element_desc, element_price, element_type} = req.body;
    const cleanDescription = element_desc.trim();

    const [result] = await pool.query(`INSERT INTO trackost_elements 
    (user_id, element_desc, element_price, element_type) VALUES (?, ?, ?, ?)`, 
    [userId, cleanDescription, element_price, element_type]);

    res.status(201).json({ 
        message: "Element added successfully",
        data: {
            id: result.insertId,
            user_id: userId,
            element_desc: cleanDescription,
            element_price,
            element_type,
            date: new Date(),
        }
    });
});
export const addQuickAdd = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const validationError = validateRecord(req.body, {
        descriptionKey: "quick_desc",
        priceKey: "quick_price",
        typeKey: "quick_type"
    });
    if (validationError) {
        return res.status(400).json(validationError);
    }

    const {quick_desc, quick_price, quick_type} = req.body;
    const cleanDescription = quick_desc.trim();

    const [result] = await pool.query(`INSERT INTO trackost_quicks 
    (user_id, quick_desc, quick_price, quick_type) VALUES (?, ?, ?, ?)`, 
    [userId, cleanDescription, quick_price, quick_type]);

    res.status(201).json({ 
        message: "Quick added successfully",
        data: {
            id: result.insertId,
            user_id: userId,
            quick_desc: cleanDescription,
            quick_price,
            quick_type,
            date: new Date(),
        }
    });
});

//DELETE
export const deleteElement = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Please provide a JSON object.");
    }
    const { element_id } = req.body;
    if (!isPositiveIntegerId(element_id)) {
        return res.status(400).json("Please provide a valid element_id.");
    }

    const [result] = await pool.query(`DELETE FROM trackost_elements WHERE element_id = ? AND user_id = ?`, 
    [element_id, userId]);

    if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Element not found" });
    }

    res.sendStatus(204);
});
export const deleteQuickAdd = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Please provide a JSON object.");
    }
    const { quick_id } = req.body;
    if (!isPositiveIntegerId(quick_id)) {
        return res.status(400).json("Please provide a valid quick_id.");
    }

    const [result] = await pool.query(`DELETE FROM trackost_quicks WHERE quick_id = ? AND user_id = ?`, 
    [quick_id, userId]);

    if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Quick not found" });
    }

    res.sendStatus(204);
});

//PUT
export const updateElement = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const validationError = validateRecord(req.body, {
        idKey: "element_id",
        descriptionKey: "element_desc",
        priceKey: "element_price",
        typeKey: "element_type"
    });
    if (validationError) {
        return res.status(400).json(validationError);
    }

    const {element_id, element_desc, element_price, element_type} = req.body;
    const cleanDescription = element_desc.trim();

    const [result] = await pool.query(
        `UPDATE trackost_elements 
         SET element_desc = ?, element_price = ?, element_type = ? 
         WHERE element_id = ? AND user_id = ?`,
        [cleanDescription, element_price, element_type, element_id, userId]
    );   

    if (result.affectedRows === 0) {
        return res.status(400).json("Element not found");
    }
    res.status(200).json({ 
        message: "Element Updated successfully",
        data: {
            element_id,
            element_desc: cleanDescription,
            element_price,
            element_type,
            date: new Date(),
        }
    });
});
export const updateQuickAdd = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const validationError = validateRecord(req.body, {
        idKey: "quick_id",
        descriptionKey: "quick_desc",
        priceKey: "quick_price",
        typeKey: "quick_type"
    });
    if (validationError) {
        return res.status(400).json(validationError);
    }

    const {quick_id, quick_desc, quick_price, quick_type} = req.body;
    const cleanDescription = quick_desc.trim();

    const [result] = await pool.query(
        `UPDATE trackost_quicks 
         SET quick_desc = ?, quick_price = ?, quick_type = ? 
         WHERE quick_id = ? AND user_id = ? `,
        [cleanDescription, quick_price, quick_type, quick_id, userId]
    );   

    if (result.affectedRows === 0) {
        return res.status(404).json("Quick not found");
    }
    res.status(200).json({ 
        message: "Quick Updated successfully",
        data: {
            quick_id,
            quick_desc: cleanDescription,
            quick_price,
            quick_type,
            date: new Date(),
        }
    });
});
