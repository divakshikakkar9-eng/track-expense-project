import express from "express";
import {
    setBudget,
    getBudgetStatus,
    deleteBudget  
} from "../controllers/budgetController.js";

const router = express.Router();

router.post("/", setBudget);
router.get("/status", getBudgetStatus);
router.delete("/", deleteBudget);

export default router;