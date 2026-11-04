import { useEffect, useState } from "react";


function QuickAddList({ refresh, setRefresh }) {

    const [quicks, setQuicks] = useState([])

    useEffect(() => {
        const token = localStorage.getItem("token");

        fetch("http://localhost:3000/track/quicks", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(async res => {
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to fetch quicks");
            }

            return data;
        })
        .then(data => {
            setQuicks(data.rows || []);
        })
        .catch((err) => console.error(err.message));
    }, [refresh]);

    async function handleDelete(deletedQuick) {
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:3000/track/quicks", {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({quick_id: deletedQuick.quick_id})
        });

        if (!response.ok) {
            const data = await response.json();
            // throw new Error(data.error || data.message || "Failed to Delete quick");
            console.log("Server response:", data);
            return;

        }    

        setRefresh(prev => prev + 1);
    }

    async function handleAdd(addedQuick) {
        const token = localStorage.getItem("token");

        const price = Number(addedQuick.quick_price);

        if (
            addedQuick.quick_price == null ||
            String(addedQuick.quick_price).trim() === "" ||
            !Number.isFinite(price)
        ) {
            throw new Error("Invalid quick price.");
        }

        const addedElement = {
            element_type: addedQuick.quick_type,
            element_desc: addedQuick.quick_desc,
            element_price: price
        }

        const response = await fetch("http://localhost:3000/track/elements", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(addedElement)    
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || data.message || "Failed to Add Element from Quick");
        }    

        setRefresh(prev => prev + 1);
    }

    return (
        <div id="quicks_container">
            {quicks.map((quick) => (
                <div className="quicks_div" key={quick.quick_id}>
                    <div className="Quicks_Section">
                        {quick.quick_desc} | {quick.quick_price}DA
                    </div>
                    <button className="quick_btn" id="quick_add_btn" onClick={() => handleAdd(quick)}>
                        Add Element
                    </button>  
                    <button className="quick_btn" id="quick_delete_btn" onClick={() => handleDelete(quick)} >
                        Delete
                    </button>    
                </div>
            ))}
            <hr />
        </div>
    )
}

export default QuickAddList;