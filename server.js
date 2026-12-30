const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173'
}));

app.use(express.json());

app.get('/api/projects', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT * FROM projects ORDER BY id'
        );

        res.status(200).json(result.rows);
    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to retrieve projects'
        });
    }
});

app.get('/api/projects/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const result = await pool.query(
            'SELECT * FROM projects WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Project not found'
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to retrieve project'
        });
    }
});

app.post('/api/projects', async (req, res) => {
    try {
        const { name, description } = req.body;

        if (typeof name !== 'string' || !name.trim() ||
            typeof description !== 'string' || !description.trim() ||
            name.length > 100 || description.length > 1000) {
            return res.status(400).json({
                error: 'VALIDATION_ERROR',
                message: 'Invalid project name or description'
            });
        }

        const result = await pool.query(
            'INSERT INTO projects (name, description) VALUES ($1, $2) RETURNING *',
            [name.trim(), description.trim()]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to create project'
        });
    }
});

app.patch('/api/projects/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { name, description } = req.body;

        if (
            (name === undefined && description === undefined) ||
            (name !== undefined &&
                (typeof name !== 'string' || !name.trim() || name.length > 100)) ||
            (description !== undefined &&
                (typeof description !== 'string' || !description.trim() || description.length > 1000))
        ) {
            return res.status(400).json({
                error: 'VALIDATION_ERROR',
                message: 'Invalid project details'
            });
        }

        const result = await pool.query(
            `UPDATE projects
             SET name = COALESCE($1, name),
                 description = COALESCE($2, description)
             WHERE id = $3
             RETURNING *`,
            [name ?? null, description ?? null, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Project not found'
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to update project'
        });
    }
});

app.delete('/api/projects/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const result = await pool.query(
            'DELETE FROM projects WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Project not found'
            });
        }

        res.status(204).send();

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to delete project'
        });
    }
});

app.get('/api/issues', async (req, res) => {
    try {
        const projectId = req.query.projectId;
        let result;

        if (projectId !== undefined) {
            result = await pool.query(
                'SELECT id, project_id AS "projectId", title, description, status FROM issues WHERE project_id = $1 ORDER BY id',
                [projectId]
            );
        } else {
            result = await pool.query(
                'SELECT id, project_id AS "projectId", title, description, status FROM issues ORDER BY id'
            );
        }

        res.status(200).json(result.rows);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to retrieve issues'
        });
    }
});

app.get('/api/issues/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const result = await pool.query(
            'SELECT id, project_id AS "projectId", title, description, status FROM issues WHERE id = $1',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Issue not found'
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to retrieve issue'
        });
    }
});

app.post('/api/issues', async (req, res) => {
    try {
        const { projectId, title, description } = req.body;

        if (!Number.isInteger(projectId) || projectId <= 0 ||
            typeof title !== 'string' || !title.trim() ||
            typeof description !== 'string' || !description.trim() ||
            title.length > 150 || description.length > 2000) {

            return res.status(400).json({
                error: 'VALIDATION_ERROR',
                message: 'Invalid issue details'
            });
        }

        const result = await pool.query(
            `INSERT INTO issues
             (project_id, title, description)
             VALUES ($1, $2, $3)
             RETURNING id, project_id AS "projectId", title, description, status`,
            [projectId, title.trim(), description.trim()]
        );

        res.status(201).json(result.rows[0]);

    } catch (error) {
        if (error.code === '23503') {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Project not found'
            });
        }

        console.error(error.message);
        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to create issue'
        });
    }
});

app.patch('/api/issues/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { title, description, status } = req.body;

        if (
            (title === undefined && description === undefined &&
                status === undefined) ||
            (title !== undefined &&
                (typeof title !== 'string' || !title.trim() ||
                    title.length > 150)) ||
            (description !== undefined &&
                (typeof description !== 'string' ||
                    !description.trim() ||
                    description.length > 2000))
        ) {
            return res.status(400).json({
                error: 'VALIDATION_ERROR',
                message: 'Invalid issue details'
            });
        }

        const existing = await pool.query(
            'SELECT * FROM issues WHERE id = $1',
            [id]
        );

        if (existing.rows.length === 0) {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Issue not found'
            });
        }

        const currentStatus = existing.rows[0].status;

        const allowedTransitions = {
            open: ['in_progress'],
            in_progress: ['open', 'closed'],
            closed: ['open']
        };

        if (status !== undefined) {
            if (!['open', 'in_progress', 'closed'].includes(status)) {
                return res.status(400).json({
                    error: 'VALIDATION_ERROR',
                    message: 'Invalid status'
                });
            }

            if (status !== currentStatus &&
                !allowedTransitions[currentStatus].includes(status)) {

                return res.status(409).json({
                    error: 'CONFLICT',
                    message: 'Invalid status transition'
                });
            }
        }

        const result = await pool.query(
            `UPDATE issues
             SET title = COALESCE($1, title),
                 description = COALESCE($2, description),
                 status = COALESCE($3, status)
             WHERE id = $4 AND status = $5
             RETURNING id, project_id AS "projectId", title, description, status`,
            [title ?? null, description ?? null,
                status ?? null, id, currentStatus]
        );

        if (result.rows.length === 0) {
            return res.status(409).json({
                error: 'CONFLICT',
                message: 'Issue changed. Please try again'
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to update issue'
        });
    }
});

app.delete('/api/issues/:id', async (req, res) => {
    try {
        const id = req.params.id;

        const result = await pool.query(
            'DELETE FROM issues WHERE id = $1 RETURNING id',
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Issue not found'
            });
        }

        res.status(204).send();

    } catch (error) {
        console.error(error.message);
        res.status(500).json({
            error: 'INTERNAL_ERROR',
            message: 'Unable to delete issue'
        });
    }
});

app.get('/api/comments', async (req, res) => {
    try {
        const { issueId } = req.query;

        let result;

        if (issueId) {
            result = await pool.query(
                'SELECT id, issue_id AS "issueId", author, content FROM comments WHERE issue_id = $1 ORDER BY id',
                [issueId]
            );
        } else {
            result = await pool.query(
                'SELECT id, issue_id AS "issueId", author, content FROM comments ORDER BY id'
            );
        }

        res.status(200).json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'SERVER_ERROR',
            message: 'Failed to retrieve comments'
        });
    }
});

app.get('/api/comments/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, issue_id AS "issueId", author, content FROM comments WHERE issue_id = $1',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Comment not found'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'SERVER_ERROR',
            message: 'Failed to retrieve comment'
        });
    }
});

app.post('/api/comments', async (req, res) => {
    try {
        const { issueId, author, content } = req.body || {};

        if (
            !Number.isInteger(issueId) ||
            issueId <= 0 ||
            typeof author !== 'string' ||
            !author.trim() ||
            author.length > 100 ||
            typeof content !== 'string' ||
            !content.trim() ||
            content.length > 1000
        ) {
            return res.status(400).json({
                error: 'VALIDATION_ERROR',
                message: 'Invalid comment details'
            });
        }

        const result = await pool.query(
            `INSERT INTO comments (issue_id, author, content)
             VALUES ($1, $2, $3) RETURNING id, issue_id AS "issueId", author, content`,
            [issueId, author, content]
        );

        res.status(201).json(result.rows[0]);
    } catch (error) {
        if (error.code === '23503') {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Issue not found'
            });
        }

        console.error(error);
        res.status(500).json({
            error: 'SERVER_ERROR',
            message: 'Failed to create comment'
        });
    }
});

app.patch('/api/comments/:id', async (req, res) => {
    try {
        const { author, content } = req.body || {};

        if (
            (author === undefined && content === undefined) ||
            (author !== undefined &&
                (typeof author !== 'string' ||
                 !author.trim() ||
                 author.length > 100)) ||
            (content !== undefined &&
                (typeof content !== 'string' ||
                 !content.trim() ||
                 content.length > 1000))
        ) {
            return res.status(400).json({
                error: 'VALIDATION_ERROR',
                message: 'Invalid comment details'
            });
        }

        const result = await pool.query(
            `UPDATE comments
             SET author = COALESCE($1, author),
                 content = COALESCE($2, content)
             WHERE id = $3
             RETURNING id, issue_id AS "issueId", author, content`,
            [author, content, req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Comment not found'
            });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'SERVER_ERROR',
            message: 'Failed to update comment'
        });
    }
});

app.delete('/api/comments/:id', async (req, res) => {
    try {
        const result = await pool.query(
            'DELETE FROM comments WHERE id = $1 RETURNING id',
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: 'NOT_FOUND',
                message: 'Comment not found'
            });
        }

        res.status(204).send();
    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: 'SERVER_ERROR',
            message: 'Failed to delete comment'
        });
    }
});


const port = Number(process.env.PORT || 3000);

app.listen(port, '0.0.0.0', () => {
    console.log('Server running on port ' + port);
});