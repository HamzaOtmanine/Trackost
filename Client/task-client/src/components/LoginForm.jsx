import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/api";

function LoginForm() {

    const navigate = useNavigate();

    const [userEmail, setUserEmail] = useState("");
    const [userPassword, setUserPassword] = useState("");
    const [error, setError] = useState("");

    
    async function handleSubmit(e) {
        e.preventDefault();

        setError("");

        const userData = {
            user_email: userEmail,
            user_password: userPassword
        }
        
        try {
            const data = await apiRequest("/auth/login", {
                method: "POST",
                body: userData
            });

            if (!data?.token) {
                throw new Error("The server did not return an authentication token.");
            }

            localStorage.setItem("token", data.token);
            navigate("/track");

        } catch (error) {
            setError(error.message || "Login failed.");
        }

    }

    return (
        <div>
            <form id="login_form" onSubmit={handleSubmit}>

                <label htmlFor="login_email">Email: </label>
                <input type="email" name="login_email" id="login_email" placeholder="example@domain.com"
                value={userEmail} onChange={(e) => setUserEmail(e.target.value)} />

                <label htmlFor="login_password">Password: </label>
                <input type="password" name="login_password" id="login_password" placeholder="example_password_123"
                value={userPassword} onChange={(e) => setUserPassword(e.target.value)} />

                {error && <p>{error}</p>}

                <input type="submit" value="Login" className="form_btn" id="login_btn"/>
                
            </form>
            <a href="">Forgot Password?</a>
            <a href="/signup">Don't have an account? Sign up</a>
        </div>
    )
}

export default LoginForm;