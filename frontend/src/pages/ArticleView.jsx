import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { getToken, getUser } from "../services/auth";
import ReactMarkdown from "react-markdown";

export default function ArticleView() {
  const { id } = useParams();
  const nav = useNavigate();
  const user = getUser();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [summarizing, setSummarizing] = useState(false);

  const editMode = window.location.search.includes("edit=1");

  async function load() {
    try {
      const res = await api.get(`/articles/${id}`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      setArticle(res.data);
    } catch (err) {
      console.log(err);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function summarize() {
    try {
      setSummarizing(true);
      const res = await api.post(
        `/articles/${id}/summarize`,
        {},
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );
      setArticle(res.data.article);
    } catch (err) {
      alert("Summary failed");
    }
    setSummarizing(false);
  }

  async function deleteArticle() {
    if (!confirm("Delete?")) return;

    await api.delete(`/articles/${id}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });

    nav("/");
  }

  if (loading) return <p>Loading...</p>;
  if (!article) return <p>Not found</p>;

  const canEdit =
    user && (user.role === "admin" || user.id === article.createdBy?._id);

  const canDelete = user && user.role === "admin";

  return (
    <div>
      <h2>{article.title}</h2>

      <p>
        <strong>Author:</strong> {article.createdBy?.name}
        <br />
        <strong>Created:</strong> {new Date(article.createdAt).toLocaleString()}
      </p>

      <h3>Content:</h3>

      {editMode ? (
        <>
          <textarea
            rows={10}
            style={{ width: "100%" }}
            value={article.content}
            onChange={(e) =>
              setArticle({ ...article, content: e.target.value })
            }
          ></textarea>

          <br />

          <button
            onClick={async () => {
              await api.put(
                `/articles/${id}`,
                {
                  title: article.title,
                  content: article.content,
                  tags: article.tags,
                },
                { headers: { Authorization: `Bearer ${getToken()}` } }
              );
              nav(`/articles/${id}`);
            }}
          >
            Save Changes
          </button>

          <button onClick={() => nav(`/articles/${id}`)}>Cancel</button>
        </>
      ) : (
        <ReactMarkdown>{article.content}</ReactMarkdown>
      )}

      {!editMode && (
        <>
          <h3>Summary</h3>
          <p>{article.summary || "No summary yet"}</p>

          <button disabled={summarizing} onClick={summarize}>
            {summarizing ? "Summarizing..." : "Summarize"}
          </button>
        </>
      )}

      <br />
      <br />

      {!editMode && canEdit && (
        <button onClick={() => nav(`/articles/${id}?edit=1`)}>Edit</button>
      )}

      {!editMode && canDelete && (
        <button onClick={deleteArticle} style={{ marginLeft: 10, color: "red" }}>
          Delete
        </button>
      )}

      <br /><br />

      <button onClick={() => nav("/")}>Back</button>
    </div>
  );
}
