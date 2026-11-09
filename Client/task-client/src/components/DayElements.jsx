import { useEffect, useState} from "react";
import { apiRequest } from "../api/api";

function DayElements({ refresh, setRefresh, setEditingElement  }) {

    const [elements, setElements] = useState([]);

    useEffect(() => {
        const controller = new AbortController();

        apiRequest("/track/elements", {
            authenticated: true,
            signal: controller.signal
        })
        .then(data => {
            setElements(data.rows || []);
        })
        .catch(error => {
            if  (error.name !== "AbortError") {
                console.error(error.message);
            }
        });

        return () => controller.abort();
    }, [refresh]);

    async function handleDelete(DeletedElement) {
        await apiRequest("/track/elements", {
            method: "DELETE",
            authenticated: true,
            body: {
                element_id: DeletedElement.element_id
            }
        });

        setRefresh(prev => prev + 1);
    }

    async function handleSave(savedElement) {

        const price = Number(savedElement.element_price);

        if (
            savedElement.element_price == null ||
            String(savedElement.element_price).trim() === "" ||
            !Number.isFinite(price)
        ) {
            throw new Error("Invalid element price.");
        }

        const addedQuick = {
            quick_type: savedElement.element_type,
            quick_desc: savedElement.element_desc,
            quick_price: price
        }

        await apiRequest("/track/quicks", {
            method: "POST",
            authenticated: true,
            body: addedQuick
        });

        setRefresh(prev => prev + 1);
    }

    const dateSections = elements.reduce((acc, element) => {
        const formattedDate = element.created_at.substring(0, 10);
        

        if (!acc[formattedDate]) {
            acc[formattedDate] = [];
        }
        acc[formattedDate].push(element)

        return acc;
    }, {});

    return (
        <div id="elements_container">
            {Object.entries(dateSections).map(([date, item]) => (
                <div key={date} className="dateElementsSection">
                    <h2 className="dateElementsTitle">{date}</h2>
                    {item.map((element) => (
                        <div className="elements_div" key={element.element_id}>
                            <div className="dateElement">
                                {element.element_desc} | {element.element_price}DA
                            </div>
                            <button className="element_btn" id="save_btn" onClick={() => handleSave(element)}>
                                Save
                            </button>
                            <button className="element_btn" id="edit_btn" onClick={() => setEditingElement(element)}>
                                Edit
                            </button>
                            <button className="element_btn" id="delete_btn" onClick={() => handleDelete(element)}>
                                Delete
                            </button>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
} 

export default DayElements;