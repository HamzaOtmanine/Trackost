import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import TrackPage from "./pages/TrackPage"
import LoginPage from "./pages/LoginPage"
import SignupPage from "./pages/SignupPage"

function App() {

  const token = localStorage.getItem("token");

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={token ? <Navigate to="/track" replace /> : <Navigate to="/login" replace />}
        />
        <Route path="/track" element={<TrackPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Routes>
    </BrowserRouter>  
  ) 
}

export default App;
