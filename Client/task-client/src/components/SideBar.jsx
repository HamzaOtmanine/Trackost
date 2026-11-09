import { useEffect } from "react";
import { useState } from "react";
import { apiRequest } from "../api/api";

function SideBar({ refresh }) {
    const [totalExpense, setTotalExpense] = useState(0);
    const [totalIncome, setTotalIncome] = useState(0);

    
    useEffect(() => {
        const controller = new AbortController();

        async function loadTotals() {
            try {
                const [expenseData, incomeData] = await Promise.all([
                    apiRequest("/track/totals/expense", {
                        authenticated: true,
                        signal: controller.signal
                    }),

                    apiRequest("/track/totals/income", {
                        authenticated: true,
                        signal: controller.signal
                    })
                ]);

                setTotalExpense(expenseData.total);
                setTotalIncome(incomeData.total);
            } catch (error) {
                if (error.name !== "AbortError") {
                    console.error(error.message);
                }
            }
        }

        loadTotals();

        return () => controller.abort();
    }, [refresh]);


    return (
        <div>
            <p>Total Expense: <span>{totalExpense} DA</span></p>
            <p>Total Income: <span>{totalIncome} DA</span></p>
        </div>
    );
}

export default SideBar;