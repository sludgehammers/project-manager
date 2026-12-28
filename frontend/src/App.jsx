import { useEffect, useState } from 'react';
import { request } from './api';
import './App.css';
import Issues from './issues';

function App() {
    const [projects, setProjects] = useState([]);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedProject, setSelectedProject] = useState(null);

    async function loadProjects() {
        const data = await request('/projects');
        setProjects(data);
    }

    useEffect(() => {
        loadProjects()
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    function clearForm() {
        setName('');
        setDescription('');
        setEditingId(null);
    }

    async function saveProject(event) {
        event.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = { name, description };

            if (editingId === null) {
                await request('/projects', 'POST', data);
            } else {
                await request(
                    '/projects/' + editingId,
                    'PATCH',
                    data
                );
            }

            clearForm();
            await loadProjects();

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function editProject(id) {
        setLoading(true);
        setError('');

        try {
            const project = await request('/projects/' + id);

            setEditingId(project.id);
            setName(project.name);
            setDescription(project.description);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function deleteProject(id) {
        if (!window.confirm('Delete this project and its issues?')) {
            return;
        }

        setLoading(true);
        setError('');

        try {
            await request('/projects/' + id, 'DELETE');
            clearForm();
            await loadProjects();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="container">
            <header>
                <h1>Project Manager</h1>
                <p>Manage projects and issues</p>
            </header>

            {loading && <p>Loading...</p>}
            {error && <p className="error">{error}</p>}

            <section className="panel">
                <h2>
                    {editingId === null
                        ? 'Create Project'
                        : 'Edit Project'}
                </h2>

                <form onSubmit={saveProject}>
                    <label htmlFor="name">Project name</label>
                    <input
                        id="name"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        maxLength={100}
                        required
                    />

                    <label htmlFor="description">Description</label>
                    <textarea
                        id="description"
                        value={description}
                        onChange={e => setDescription(e.target.value)}
                        maxLength={1000}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {editingId === null ? 'Add Project' : 'Save Changes'}
                    </button>

                    {editingId !== null && (
                        <button type="button" onClick={clearForm}>
                            Cancel
                        </button>
                    )}
                </form>
            </section>

            <h2>Existing Projects</h2>

            {!loading && projects.length === 0 && (
                <p>No projects found.</p>
            )}

            {projects.map(project => (
                <section className="panel" key={project.id}>
                    <h3>{project.name}</h3>
                    <p>{project.description}</p>

                    <button
                        disabled={loading}
                        onClick={() => editProject(project.id)}
                    >
                        Edit
                    </button>

                    <button
                        className="delete"
                        disabled={loading}
                        onClick={() => deleteProject(project.id)}
                    >
                        Delete
                    </button>
                    <button
    disabled={loading}
    onClick={() =>
        setSelectedProject(
            selectedProject === project.id
                ? null
                : project.id
        )
    }
>
    {selectedProject === project.id
        ? 'Hide Issues'
        : 'View Issues'}
</button>

{selectedProject === project.id && (
    <Issues
        key={project.id}
        projectId={project.id}
    />
)}
                </section>
            ))}
        </div>
    );
}

export default App;