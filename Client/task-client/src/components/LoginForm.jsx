import { useState } from "react";
import { useNavigate } from "react-router-dom";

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
        
        const response = await fetch("http://localhost:3000/auth/login",
            {
                method: "POST",
                headers: {
                "Content-Type": "application/json"
                },
                body: JSON.stringify(userData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            setError(data);
            return
        }

        localStorage.setItem("token", data.token);
        navigate("/track");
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