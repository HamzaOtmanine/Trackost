import { useState } from "react";
import { useRef } from "react";
import { apiRequest } from "../api/api";

function ElementFrom({ setRefresh, editingElement, setEditingElement     }) {
    const [elementType, setElementType] = useState(editingElement?.element_type || "expense");
    const [elementDesc, setElementDesc] = useState(editingElement?.element_desc || "");
    const [elementPrice, setElementPrice] = useState(editingElement?.element_price || "");

    const descRef = useRef(null);

    
async function handleSubmit(e) {
    e.preventDefault();

    const element = {
        ...(editingElement && {
            element_id: editingElement.element_id
        }),
        element_type: elementType,
        element_desc: elementDesc,
        element_price: Number(elementPrice)
    };

    await apiRequest("/track/elements", {
        method: editingElement ? "PUT" : "POST",
        authenticated: true,
        body: element
    });

    setRefresh(prev => prev + 1);

    if (editingElement) {
        setEditingElement(null);
    }

    setElementDesc("");
    setElementPrice("");
    descRef.current?.focus();
}

    return (
        <div>
            <form id="element_form" onSubmit={handleSubmit}>
                
                <select name="elementType" id="element-type-select" value={elementType}
                onChange={(e) => setElementType(e.target.value)}>
                    <option value="expense">Expense</option>
                    <option value="income">Income</option>
                </select>

                <input type="text" placeholder="Enter Element Description" id="element-desc"
                value={elementDesc} onChange={(e) => setElementDesc(e.target.value)} ref={descRef} />

                <input type="number" placeholder="Enter Element Price" id="element-price" 
                value={elementPrice} onChange={(e) => setElementPrice(e.target.value)} />

                <input type="submit" value={editingElement ? "Update Element" : "Add Element"} id="element-sbmt" />
            </form>
            <hr />
        </div>
    )
}

export default ElementFrom;