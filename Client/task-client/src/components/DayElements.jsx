import { useEffect, useState} from "react";

function DayElements({ refresh, setRefresh, setEditingElement  }) {

    const [elements, setElements] = useState([]);

    useEffect(() => {

        const token = localStorage.getItem("token");

        fetch("http://localhost:3000/track/elements", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(async res => {
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Failed to fetch elements");
            }

            return data;
        })
        .then(data => {
            setElements(data.rows || []);
        })
        .catch((err) => console.error(err.message));
    }, [refresh]);

    async function handleDelete(DeletedElement) {
        const token = localStorage.getItem("token");

        const response = await fetch("http://localhost:3000/track/elements", {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({element_id: DeletedElement.element_id})
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || data.message || "Failed to Delete element");
        }    

        setRefresh(prev => prev + 1);
    }

    async function handleSave(savedElement) {
        const token = localStorage.getItem("token");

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

        const response = await fetch("http://localhost:3000/track/quicks", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(addedQuick)
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.error || data.message || "Failed to Save Element to Quick");
        }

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