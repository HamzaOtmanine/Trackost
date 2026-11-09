import { useEffect, useState } from "react";
import { apiRequest } from "../api/api";

function QuickAddList({ refresh, setRefresh }) {

    const [quicks, setQuicks] = useState([])

    useEffect(() => {
        const controller = new AbortController();

        apiRequest("/track/quicks", {
            authenticated: true,
            signal: controller.signal
        })
        .then(data => {
            setQuicks(data.rows || []);
        })
        .catch(error => {
            if (error.name !== "AbortError") {
                console.error(error.message);
            }
        });

        return () => controller.abort();
    }, [refresh]);

    async function handleDelete(deletedQuick) {
        await apiRequest("/track/quicks", {
            method: "DELETE",
            authenticated: true,
            body: {
                quick_id: deletedQuick.quick_id
            }
        });

        setRefresh(prev => prev + 1);
    }

    async function handleAdd(addedQuick) {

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

        await apiRequest("/track/elements", {
            method: "POST",
            authenticated: true,
            body: addedElement
        });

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