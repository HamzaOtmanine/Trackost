import { asyncHandler } from "../middleware/asyncHandler.js";

export function createTrackController(pool) {

// VALIDATION
const allowedTypes = ["expense", "income"];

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

function isValidDescription(description) {
    return typeof description === "string" && description.trim().length > 0;
}

function isValidPrice(price) {
    return typeof price === "number" && Number.isFinite(price);
}

function isValidType(type) {
    return allowedTypes.includes(type);
}

function isValidId(id) {
    return Number.isSafeInteger(id) && id > 0;
}

//GET
const getTotalExpense = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const [rows] = await pool.query("SELECT SUM(element_price) AS total FROM trackost_elements WHERE user_id = ? AND element_type = ?",
    [userId, "expense"] );
    const total = Number(rows[0].total || 0);

    res.status(200).json({ total });
});    
const getTotalIncome = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const [rows] = await pool.query("SELECT SUM(element_price) AS total FROM trackost_elements WHERE user_id = ? AND element_type = ?",
    [userId, "income"] );
    const total = Number(rows[0].total || 0);

    res.status(200).json({ total });
});
const getAllElements = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const [rows] = await pool.query("SELECT * FROM trackost_elements WHERE user_id = ?", [userId]);

    res.status(200).json({ rows });
})
const getQuickAddList = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const [rows] = await pool.query("SELECT * FROM trackost_quicks WHERE user_id = ?", [userId]);

    res.status(200).json({ rows })
});

//POST
const addElement = asyncHandler(async (req, res) => {
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Request body must be a JSON object.");
    }

    const userId = req.user.id;
    const {element_desc, element_price, element_type} = req.body;

    if (!isValidDescription(element_desc)) {
        return res.status(400).json("Please provide a valid element_desc.");
    }

    if (!isValidPrice(element_price)) {
        return res.status(400).json("element_price must be a finite number.");
    }

    if (!isValidType(element_type)) {
        return res.status(400).json('element_type must be "expense" or "income".');
    }

    const cleanElementDesc = element_desc.trim();

    const [result] = await pool.query(`INSERT INTO trackost_elements 
    (user_id, element_desc, element_price, element_type) VALUES (?, ?, ?, ?)`, 
    [userId, cleanElementDesc, element_price, element_type]);

    res.status(201).json({ 
        message: "Element added successfully",
        data: {
            id: result.insertId,
            user_id: userId,
            element_desc: cleanElementDesc,
            element_price: Number(element_price),
            element_type,
            date: new Date(),
        }
    });
});
const addQuickAdd = asyncHandler(async (req, res) => {
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Request body must be a JSON object.");
    }

    const userId = req.user.id;
    const { quick_desc, quick_price, quick_type } = req.body;

    if (!isValidDescription(quick_desc)) {
        return res.status(400).json("Please provide a valid quick_desc.");
    }

    if (!isValidPrice(quick_price)) {
        return res.status(400).json("quick_price must be a finite number.");
    }

    if (!isValidType(quick_type)) {
        return res.status(400).json('quick_type must be "expense" or "income".');
    }

    const cleanQuickDesc = quick_desc.trim();

    const [result] = await pool.query(
        `INSERT INTO trackost_quicks
        (user_id, quick_desc, quick_price, quick_type) VALUES (?, ?, ?, ?)`,
        [userId, cleanQuickDesc, quick_price, quick_type]
    );

    res.status(201).json({
        message: "Quick added successfully",
        data: {
            id: result.insertId,
            user_id: userId,
            quick_desc: cleanQuickDesc,
            quick_price: Number(quick_price),
            quick_type,
            date: new Date(),
        }
    });
});

// DELETE
const deleteElement = asyncHandler(async (req, res) => {
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Request body must be a JSON object.");
    }

    const userId = req.user.id;
    const { element_id } = req.body;

    if (!isValidId(element_id)) {
        return res.status(400).json("element_id must be a positive integer.");
    }

    const [result] = await pool.query(
        "DELETE FROM trackost_elements WHERE element_id = ? AND user_id = ?",
        [element_id, userId]
    );

    if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Element not found" });
    }

    return res.sendStatus(204);
});
const deleteQuickAdd = asyncHandler(async (req, res) => {
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Request body must be a JSON object.");
    }

    const userId = req.user.id;
    const { quick_id } = req.body;

    if (!isValidId(quick_id)) {
        return res.status(400).json("quick_id must be a positive integer.");
    }

    const [result] = await pool.query(
        "DELETE FROM trackost_quicks WHERE quick_id = ? AND user_id = ?",
        [quick_id, userId]
    );

    if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Quick not found" });
    }

    return res.sendStatus(204);
});

// PUT
const updateElement = asyncHandler(async (req, res) => {
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Request body must be a JSON object.");
    }

    const userId = req.user.id;
    const { element_id, element_desc, element_price, element_type } = req.body;

    if (!isValidId(element_id)) {
        return res.status(400).json("element_id must be a positive integer.");
    }

    if (!isValidDescription(element_desc)) {
        return res.status(400).json("Please provide a valid element_desc.");
    }

    if (!isValidPrice(element_price)) {
        return res.status(400).json("element_price must be a finite number.");
    }

    if (!isValidType(element_type)) {
        return res.status(400).json('element_type must be "expense" or "income".');
    }

    const cleanElementDesc = element_desc.trim();

    const [result] = await pool.query(
        `UPDATE trackost_elements
         SET element_desc = ?, element_price = ?, element_type = ?
         WHERE element_id = ? AND user_id = ?`,
        [cleanElementDesc, element_price, element_type, element_id, userId]
    );

    if (result.affectedRows === 0) {
        return res.status(400).json("Element not found");
    }

    res.status(200).json({
        message: "Element Updated successfully",
        data: {
            element_id,
            element_desc: cleanElementDesc,
            element_price: Number(element_price),
            element_type,
            date: new Date(),
        }
    });
});
const updateQuickAdd = asyncHandler(async (req, res) => {
    if (!isPlainObject(req.body)) {
        return res.status(400).json("Request body must be a JSON object.");
    }

    const userId = req.user.id;
    const { quick_id, quick_desc, quick_price, quick_type } = req.body;

    if (!isValidId(quick_id)) {
        return res.status(400).json("quick_id must be a positive integer.");
    }

    if (!isValidDescription(quick_desc)) {
        return res.status(400).json("Please provide a valid quick_desc.");
    }

    if (!isValidPrice(quick_price)) {
        return res.status(400).json("quick_price must be a finite number.");
    }

    if (!isValidType(quick_type)) {
        return res.status(400).json('quick_type must be "expense" or "income".');
    }

    const cleanQuickDesc = quick_desc.trim();

    const [result] = await pool.query(
        `UPDATE trackost_quicks
         SET quick_desc = ?, quick_price = ?, quick_type = ?
         WHERE quick_id = ? AND user_id = ?`,
        [cleanQuickDesc, quick_price, quick_type, quick_id, userId]
    );

    if (result.affectedRows === 0) {
        return res.status(404).json("Quick not found");
    }

    res.status(200).json({
        message: "Quick Updated successfully",
        data: {
            quick_id,
            quick_desc: cleanQuickDesc,
            quick_price: Number(quick_price),
            quick_type,
            date: new Date(),
        }
    });
});

return {
    getTotalExpense,
    getTotalIncome,
    getAllElements,
    getQuickAddList,
    addElement,
    addQuickAdd,
    deleteElement,
    deleteQuickAdd,
    updateElement,
    updateQuickAdd
};

};