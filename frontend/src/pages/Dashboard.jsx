import { useEffect, useState } from "react";
import { api } from "../services/api";
import { getUser } from "../services/auth";
import { Link, useNavigate } from "react-router-dom";

export default function Dashboard() {
  const user = getUser();
  const nav = useNavigate();

  const [articles, setArticles] = useState([]);
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // -------------------------------------------
  // ✅ FIXED load function (now uses latest q + page)
  // -------------------------------------------
  const load = async (search = q, pageNumber = page) => {
    const res = await api.get(
      `/articles?q=${search}&page=${pageNumber}&limit=5`
    );

    setArticles(res.data.articles);
    setTotalPages(res.data.meta.totalPages);
  };

  // -------------------------------------------
  // Load on mount and when page changes
  // -------------------------------------------
  useEffect(() => {
    if (user) load(q, page);
  }, [user, page]);

  // -------------------------------------------
  // 🟥 NOT LOGGED IN — Landing Page
  // -------------------------------------------
  if (!user) {
    return (
      <div>
        <h1>Welcome to Knowledge Hub</h1>
        <p>Your personal space to store, summarize, and manage articles.</p>

        <br />

        <Link to="/login">
          <button style={{ padding: "10px 20px" }}>Login</button>
        </Link>

        <Link to="/register">
          <button style={{ padding: "10px 20px", marginLeft: "10px" }}>
            Register
          </button>
        </Link>

        <br /><br />

        {/* Disabled Create Article button */}
        <button disabled style={{ opacity: 0.5 }}>
          Write an Article (Login Required)
        </button>

        <p style={{ color: "gray", marginTop: "10px" }}>
          Please log in to write and manage articles.
        </p>
      </div>
    );
  }

  // -------------------------------------------
  // 🟩 LOGGED IN — Dashboard
  // -------------------------------------------
  return (
    <div>
      <h2>Dashboard</h2>

      {/* Search Input */}
      <input
        placeholder="Search articles..."
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />

      {/* FIXED Search Button */}
      <button
        onClick={() => {
          setPage(1);
          load(q, 1); // 👍 uses latest search text
        }}
      >
        Search
      </button>

      <br /><br />

      <button onClick={() => nav("/articles/new")}>Create New Article</button>

      <br /><br />

      {/* Articles List */}
      {articles.map((a) => (
        <div
          key={a._id}
          style={{
            border: "1px solid #ddd",
            padding: "10px",
            marginBottom: "10px",
          }}
        >
          <h3>{a.title}</h3>
          <p>{a.summary || a.content.slice(0, 200) + "..."} </p>

          <Link to={`/articles/${a._id}`}>View</Link>
        </div>
      ))}

      {/* Pagination */}
      <button
        disabled={page <= 1}
        onClick={() => setPage(page - 1)}
      >
        Prev
      </button>

      <span style={{ margin: "0 10px" }}>
        Page {page} / {totalPages}
      </span>

      <button
        disabled={page >= totalPages}
        onClick={() => setPage(page + 1)}
      >
        Next
      </button>
    </div>
  );
}
