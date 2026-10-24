import { useEffect } from "react";
import { useState } from "react";

function SideBar({ refresh }) {
    const [totalExpense, setTotalExpense] = useState(0);
    const [totalIncome, setTotalIncome] = useState(0);

    useEffect(() => {
        const token = localStorage.getItem("token");

        fetch("http://localhost:3000/track/totals/expense", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(async res => {
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to get total expense");
            }

            return data;
        })
        .then(data => {
            setTotalExpense(data.total)
        });
        fetch("http://localhost:3000/track/totals/income", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(async res => {
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to get total expense");
            }

            return data;
        })
        .then(data => {
            setTotalIncome(data.total)
        });
    }, [refresh]);

    return (
        <div>
            <p>Total Expense: <span>{totalExpense} DA</span></p>
            <p>Total Income: <span>{totalIncome} DA</span></p>
        </div>
    );
}

export default SideBar;