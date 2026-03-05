import { useState } from "react";
import api from "../services/api";

export default function CommentSection({ recipeId, initialComments = [], onCommentAdded }) {
  const [comments, setComments] = useState(initialComments);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    try {
      setIsSubmitting(true);
      setError("");
      const { data } = await api.post(`/recipes/${recipeId}/comment`, { content: content.trim() });
      const updated = [data, ...comments];
      setComments(updated);
      setContent("");
      setSuccess("Comment posted.");
      if (onCommentAdded) onCommentAdded(updated.length);
    } catch (err) {
      setSuccess("");
      setError(err.response?.data?.detail || "Failed to post comment.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold">Comments</h2>
      <form onSubmit={handleSubmit} className="space-y-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          className="w-full rounded-lg border px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          rows={3}
        />
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
        >
          {isSubmitting ? "Posting..." : "Post Comment"}
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {success && <p className="text-sm text-emerald-700">{success}</p>}

      <div className="space-y-3">
        {comments.map((comment) => (
          <article key={comment.id} className="rounded-lg border bg-white p-3">
            <p className="text-sm font-medium text-slate-800">{comment.user.username}</p>
            <p className="mt-1 text-sm text-slate-700">{comment.content}</p>
          </article>
        ))}
        {comments.length === 0 && <p className="text-sm text-slate-500">No comments yet.</p>}
      </div>
    </section>
  );
}
