import { useState } from "react";
import { api } from "../services/api";
import { useNavigate } from "react-router-dom";
import { getToken } from "../services/auth";

export default function ArticleNew() {
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post(
        "/articles",
        {
          title,
          content,
          tags: tags.split(",").map((x) => x.trim()),
        },
        { headers: { Authorization: `Bearer ${getToken()}` } }
      );

      nav(`/articles/${res.data._id}`);
    } catch (error) {
      setErr(error.response?.data?.error || "Create failed");
    }
  };

  return (
    <div>
      <h2>Create Article</h2>

      <form onSubmit={submit}>
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        /><br />

        <textarea
          placeholder="Content"
          rows={10}
          value={content}
          onChange={(e) => setContent(e.target.value)}
        ></textarea><br />

        <input
          placeholder="Tags (comma separated)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        /><br />

        <button>Create</button>
      </form>

      {err && <p style={{ color: "red" }}>{err}</p>}
    </div>
  );
}
