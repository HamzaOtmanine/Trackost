import Header from "../components/Header";
import SideBar from "../components/SideBar";
import ElementFrom from "../components/ElementFrom";
import DayElements from "../components/DayElements";
import QuickAddList from "../components/QuickAddList"
import { useState } from "react";


function TrackPage() {
    const [refresh, setRefresh] = useState(0);
    const [editingElement, setEditingElement] = useState(null);

    return (<div>
        <Header />
        <SideBar refresh={refresh}/>
        <ElementFrom key={editingElement?.element_id || "new"} setRefresh={setRefresh}
            editingElement={editingElement} setEditingElement={setEditingElement}
        />
        <QuickAddList refresh={refresh} setRefresh={setRefresh} />
        <DayElements refresh={refresh} setRefresh={setRefresh}  setEditingElement={setEditingElement}/>
    </div>)
}   

export default TrackPage;