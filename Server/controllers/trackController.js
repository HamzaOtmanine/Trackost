import { pool } from "../config/db.js";
import { asyncHandler } from "../middleware/asyncHandler.js";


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

    const {element_desc, element_price, element_type} = req.body;
    
    if (!element_desc || element_price === undefined || !element_type) {
        return res.status(400).json("Please provide element_desc, element_price, and element_type.")
    }

    const [result] = await pool.query(`INSERT INTO trackost_elements 
    (user_id, element_desc, element_price, element_type) VALUES (?, ?, ?, ?)`, 
    [userId, element_desc, element_price, element_type]);

    res.status(201).json({ 
        message: "Element added successfully",
        data: {
            id: result.insertId,
            user_id: userId,
            element_desc,
            element_price: Number(element_price),
            element_type,
            date: new Date(),
        }
    });
});
export const addQuickAdd = asyncHandler(async (req, res) => {
    const userId = req.user.id;

    const {quick_desc, quick_price, quick_type} = req.body;
    
    if (!quick_desc || quick_price === undefined || !quick_type) {
        return res.status(400).json("Please provide element_desc, element_price, and element_type.")
    }

    const [result] = await pool.query(`INSERT INTO trackost_quicks 
    (user_id, quick_desc, quick_price, quick_type) VALUES (?, ?, ?, ?)`, 
    [userId, quick_desc, quick_price, quick_type]);

    res.status(201).json({ 
        message: "Quick added successfully",
        data: {
            id: result.insertId,
            user_id: userId,
            quick_desc,
            quick_price: Number(quick_price),
            quick_type,
            date: new Date(),
        }
    });
});

//DELETE
export const deleteElement = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const { element_id } = req.body;

    const [result] = await pool.query(`DELETE FROM trackost_elements WHERE element_id = ? AND user_id = ?`, 
    [element_id, userId]);

    if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Element not found" });
    }

    res.sendStatus(204).json({ 
        message: "Element Updated successfully",
        data: {
            element_id
        }
    });
});
export const deleteQuickAdd = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const { quick_id } = req.body;

    const [result] = await pool.query(`DELETE FROM trackost_quicks WHERE quick_id = ? AND user_id = ?`, 
    [quick_id, userId]);

    if (result.affectedRows === 0) {
        return res.status(404).json({ error: "Quick not found" });
    }

    res.sendStatus(204).json({ 
        message: "Quick Updated successfully",
        data: {
            quick_id
        }
    });
});

//PUT
export const updateElement = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const {element_id, element_desc, element_price, element_type} = req.body;
    
    if (!element_desc || element_price === undefined || !element_type) {
        return res.status(400).json("Please provide element_desc, element_price, and element_type.")
    }

    const [result] = await pool.query(
        `UPDATE trackost_elements 
         SET element_desc = ?, element_price = ?, element_type = ? 
         WHERE element_id = ? AND user_id = ?`,
        [element_desc, element_price, element_type, element_id, userId]
    );   

    if (result.affectedRows === 0) {
        return res.status(400).json("Element not found");
    }
    res.status(200).json({ 
        message: "Element Updated successfully",
        data: {
            element_id,
            element_desc,
            element_price: Number(element_price),
            element_type,
            date: new Date(),
        }
    });
});
export const updateQuickAdd = asyncHandler(async (req, res) => {
    const userId = req.user.id;
    const {quick_id, quick_desc, quick_price, quick_type} = req.body;
    
    if (!quick_desc || quick_price === undefined || !quick_type) {
        return res.status(400).json("Please provide quick_desc, quick_price, and quick_type.")
    }

    const [result] = await pool.query(
        `UPDATE trackost_quicks 
         SET quick_desc = ?, quick_price = ?, quick_type = ? 
         WHERE quick_id = ? AND user_id = ? `,
        [quick_desc, quick_price, quick_type, quick_id, userId]
    );   

    if (result.affectedRows === 0) {
        return res.status(404).json("Quick not found");
    }
    res.status(200).json({ 
        message: "Quick Updated successfully",
        data: {
            quick_id,
            quick_desc,
            quick_price: Number(quick_price),
            quick_type,
            date: new Date(),
        }
    });
});
