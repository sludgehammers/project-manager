import { useEffect, useState } from 'react';
import { request } from './api';

function Comments({ issueId }) {
    const [comments, setComments] = useState([]);
    const [author, setAuthor] = useState('');
    const [content, setContent] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedIssue, setSelectedIssue] = useState(null);

    async function loadComments() {
        const data = await request(
            '/comments?issueId=' + issueId
        );

        setComments(data);
    }

    useEffect(() => {
        request('/comments?issueId=' + issueId)
            .then(data => setComments(data))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [issueId]);

    function clearForm() {
        setAuthor('');
        setContent('');
        setEditingId(null);
    }

    async function saveComment(event) {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (editingId === null) {
                await request('/comments', 'POST', {
                    issueId,
                    author,
                    content
                });
            } else {
                await request(
                    '/comments/' + editingId,
                    'PATCH',
                    { author, content }
                );
            }

            clearForm();
            await loadComments();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function editComment(id) {
        setError('');
        setLoading(true);

        try {
            const comment = await request('/comments/' + id);

            setEditingId(comment.id);
            setAuthor(comment.author);
            setContent(comment.content);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function deleteComment(id) {
        if (!window.confirm('Delete this comment?')) {
            return;
        }

        setError('');
        setLoading(true);

        try {
            await request('/comments/' + id, 'DELETE');
            clearForm();
            await loadComments();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="comments-section">
            <h3>Comments</h3>

            {loading && <p>Loading comments...</p>}
            {error && <p className="error" role="alert">{error}</p>}

            <form onSubmit={saveComment}>
                <label htmlFor="author">Author</label>
                <input
                    id="author"
                    value={author}
                    onChange={e => setAuthor(e.target.value)}
                    maxLength={100}
                    required
                />

                <label htmlFor="content">Comment</label>
                <textarea
                    id="content"
                    value={content}
                    onChange={e => setContent(e.target.value)}
                    maxLength={1000}
                    required
                />

                <button type="submit" disabled={loading}>
                    {editingId === null
                        ? 'Add Comment'
                        : 'Save Comment'}
                </button>

                {editingId !== null && (
                    <button type="button" onClick={clearForm}>
                        Cancel
                    </button>
                )}
            </form>

            {!loading && comments.length === 0 && (
                <p>No comments yet.</p>
            )}

            {comments.map(comment => (
                <div className="comment-card" key={comment.id}>
                    <strong>{comment.author}</strong>
                    <p>{comment.content}</p>

                    <button
                        disabled={loading}
                        onClick={() => editComment(comment.id)}
                    >
                        Edit
                    </button>

                    <button
                        className="delete"
                        disabled={loading}
                        onClick={() => deleteComment(comment.id)}
                    >
                        Delete
                    </button>
                </div>
            ))}
        </section>
    );
}

export default Comments;