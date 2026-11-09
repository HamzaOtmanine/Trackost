import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiRequest } from "../api/api";

function SignupPage(){

    const navigate = useNavigate();

    const [userEmail, setUserEmail] = useState("");
    const [userPassword, setUserPassword] = useState("");
    const [userFullname, setUserFullname] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e) {
        e.preventDefault();

        setError("");

        const userData = {
            user_email: userEmail,
            user_password: userPassword,
            user_fullname: userFullname
        }
        
        try {
            const data = await apiRequest("/auth/signup", {
                method: "POST",
                body: userData
            });

            if (!data?.token) {
                throw new Error("The server did not return an authentication token.");
            }

            localStorage.setItem("token", data.token);
            navigate("/track");

        } catch (error) {
            setError(error.message || "Registration failed.");
        }
    }

    return (
        <div>
            <form id="signup_form" onSubmit={handleSubmit}>

                <label htmlFor="signup_email">Email: </label>
                <input type="email" name="signup_email" id="signup_email" placeholder="example@domain.com"
                value={userEmail} onChange={(e) => setUserEmail(e.target.value)} />

                <label htmlFor="signup_fullname">Full Name: </label>
                <input type="text" name="signup_fullname" id="signup_fullname" placeholder="example@domain.com"
                value={userFullname} onChange={(e) => setUserFullname(e.target.value)} />

                <label htmlFor="signup_password">Password: </label>
                <input type="password" name="signup_password" id="signup_password" placeholder="example_password_123"
                value={userPassword} onChange={(e) => setUserPassword(e.target.value)} />

                {error && <p>{error}</p>}

                <input type="submit" value="Signup" className="form_btn" id="Signup_btn"/>
                
            </form>
            <a href="/login">Already Have an account? Log In</a>
        </div>
    )
}

export default SignupPage;