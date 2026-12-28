import { useEffect, useState } from 'react';
import { request } from './api';
import Comments from './comments';

function Issues({ projectId }) {
    const [issues, setIssues] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedIssue, setSelectedIssue] = useState(null);

    async function loadIssues() {
        const data = await request(
            '/issues?projectId=' + projectId
        );
        setIssues(data);
    }

    useEffect(() => {
        request('/issues?projectId=' + projectId)
            .then(data => setIssues(data))
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, [projectId]);

    function clearForm() {
        setTitle('');
        setDescription('');
        setEditingId(null);
    }

    async function saveIssue(event) {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (editingId === null) {
                await request('/issues', 'POST', {
                    projectId,
                    title,
                    description
                });
            } else {
                await request('/issues/' + editingId, 'PATCH', {
                    title,
                    description
                });
            }

            clearForm();
            await loadIssues();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function editIssue(id) {
        setError('');
        setLoading(true);

        try {
            const issue = await request('/issues/' + id);

            setEditingId(issue.id);
            setTitle(issue.title);
            setDescription(issue.description);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function deleteIssue(id) {
        if (!window.confirm('Delete this issue and its comments?')) {
            return;
        }

        setError('');
        setLoading(true);

        try {
            await request('/issues/' + id, 'DELETE');
            clearForm();
            await loadIssues();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function changeStatus(id, status) {
        setError('');
        setLoading(true);

        try {
            await request('/issues/' + id, 'PATCH', {
                status
            });

            await loadIssues();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <section className="issues-section">
            <h2>Project Issues</h2>

            {error && <p className="error">{error}</p>}
            {loading && <p>Loading issues...</p>}

            <form onSubmit={saveIssue}>
                <h3>
                    {editingId === null
                        ? 'Create Issue'
                        : 'Edit Issue'}
                </h3>

                <label htmlFor="issue-title">Issue title</label>
                <input
                    id="issue-title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    maxLength={150}
                    required
                />

                <label htmlFor="issue-description">
                    Description
                </label>
                <textarea
                    id="issue-description"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    maxLength={2000}
                    required
                />

                <button type="submit" disabled={loading}>
                    {editingId === null
                        ? 'Add Issue'
                        : 'Save Issue'}
                </button>

                {editingId !== null && (
                    <button type="button" onClick={clearForm}>
                        Cancel
                    </button>
                )}
            </form>

            {!loading && issues.length === 0 && (
                <p>No issues found for this project.</p>
            )}

            {issues.map(issue => (
                <div className="issue-card" key={issue.id}>
                    <h3>{issue.title}</h3>
                    <p>{issue.description}</p>

                    <p className={'status ' + issue.status}>
                        Status: {issue.status.replace('_', ' ')}
                    </p>

                    <button
                        disabled={loading}
                        onClick={() => editIssue(issue.id)}
                    >
                        Edit
                    </button>

                    <button
                        className="delete"
                        disabled={loading}
                        onClick={() => deleteIssue(issue.id)}
                    >
                        Delete
                    </button>

                    {issue.status === 'open' && (
                        <button
                            disabled={loading}
                            onClick={() =>
                                changeStatus(issue.id, 'in_progress')
                            }
                        >
                            Start
                        </button>
                    )}

                    {issue.status === 'in_progress' && (
                        <>
                            <button
                                disabled={loading}
                                onClick={() =>
                                    changeStatus(issue.id, 'open')
                                }
                            >
                                Pause
                            </button>

                            <button
                                disabled={loading}
                                onClick={() =>
                                    changeStatus(issue.id, 'closed')
                                }
                            >
                                Close
                            </button>
                        </>
                    )}

                    {issue.status === 'closed' && (
                        <button
                            disabled={loading}
                            onClick={() =>
                                changeStatus(issue.id, 'open')
                            }
                        >
                            Reopen
                        </button>
                    )}
                    <button
    className="comments-button"
    disabled={loading}
    onClick={() =>
        setSelectedIssue(
            selectedIssue === issue.id
                ? null
                : issue.id
        )
    }
>
    {selectedIssue === issue.id
        ? 'Hide Comments'
        : 'View Comments'}
</button>

{selectedIssue === issue.id && (
    <Comments
        key={issue.id}
        issueId={issue.id}
    />
)}
                </div>
            ))}
        </section>
    );
}

export default Issues;