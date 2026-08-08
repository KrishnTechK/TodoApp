import { useState } from "react";

export default function TodoForm({ onCreate, submitting }) {
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim() || !desc.trim()) return;
    await onCreate({ title, desc, isComplete: false });
    setTitle("");
    setDesc("");
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <div className="field" style={{ marginBottom: 0 }}>
        <label htmlFor="title">Title</label>
        <input
          id="title"
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ship the release notes"
        />
      </div>
      <div className="field" style={{ marginBottom: 0 }}>
        <label htmlFor="desc">Details</label>
        <textarea
          id="desc"
          required
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="What needs to happen?"
        />
      </div>
      <button className="btn-primary" type="submit" disabled={submitting}>
        {submitting ? "Adding…" : "Add to ledger"}
      </button>
    </form>
  );
}
