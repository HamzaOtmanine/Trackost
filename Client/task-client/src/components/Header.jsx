import { Link } from "react-router-dom";

function Header() {
    const token = localStorage.getItem("token");
    function handleLogout() {
        localStorage.removeItem("token");
        window.location.href = "/login";
    }

    return (
        <header>
            <div className="logo">TRACKOST</div>
            <nav>
                <ul>
                    <li><Link to="/track">Track</Link></li>
                    <li><Link to="/graph">Graph</Link></li>
                    <li><Link to="/depts">Depts</Link></li>
                </ul>
            </nav>
            {token ? (
                <div className="user-actions">
                    <button
                        className="user-btn"
                        id="logout"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            ) : (
                <div className="user-actions">
                    <Link to="/login">
                        <button className="user-btn" id="login">
                            Login
                        </button>
                    </Link>
                        
                    <Link to="/signup">
                        <button className="user-btn" id="signIn">
                            Sign Up
                        </button>
                    </Link>
                </div>
            )}
        </header>
    );
}

export default Header;