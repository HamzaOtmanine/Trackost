import { Router } from "express";
import {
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
} from "../controllers/trackController.js"
import { requireAuth } from "../middleware/authMiddleware.js";

const router = Router();

// Dashboard Totals & Lists
router.get("/totals/expense", requireAuth, getTotalExpense);
router.get("/totals/income", requireAuth, getTotalIncome);
router.get("/elements", requireAuth, getAllElements);
router.get("/quicks", requireAuth, getQuickAddList);

// Element CRUD Operations
router.post("/elements", requireAuth, addElement);
router.put("/elements", requireAuth, updateElement);
router.delete("/elements", requireAuth, deleteElement);

// Quick-Add CRUD Operations
router.post("/quicks", requireAuth, addQuickAdd);
router.put("/quicks", requireAuth, updateQuickAdd);
router.delete("/quicks", requireAuth, deleteQuickAdd);

export default router;