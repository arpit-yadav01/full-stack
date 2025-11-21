import { Link, useNavigate } from "react-router-dom";
import { getUser, logout } from "../services/auth";

export default function Layout({ children }) {
  const user = getUser();
  const nav = useNavigate();

  function handleLogout() {
    logout();
    nav("/login");
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: "20px" }}>
      {/* Navbar */}
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "20px",
          paddingBottom: "10px",
          borderBottom: "1px solid #ddd",
        }}
      >
        <div>
          <Link to="/" style={{ fontSize: 24, fontWeight: "bold" }}>
            Knowledge Hub
          </Link>
        </div>

        <nav style={{ display: "flex", gap: "15px", alignItems: "center" }}>
          {user ? (
            <>
              <span>👋 {user.name || user.email}</span>

              <Link to="/">Dashboard</Link>
              <Link to="/articles/new">New Article</Link>

              {user.role === "admin" && (
                <span style={{ color: "purple", fontWeight: "bold" }}>
                  Admin
                </span>
              )}

              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          )}
        </nav>
      </header>

      {/* Page content */}
      <main>{children}</main>
    </div>
  );
}
