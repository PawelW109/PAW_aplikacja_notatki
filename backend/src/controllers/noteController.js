
const db = require("../config/database");



const getNotePermission = async (noteId, userId) => {
    const result = await db.query(
        `SELECT DISTINCT n.*, up.permission AS user_permission, gp.permission AS group_permission
         FROM notes n
         LEFT JOIN note_user_permissions up ON up.note_id = n.id AND up.user_id = $2
         LEFT JOIN note_group_permissions gp ON gp.note_id = n.id
         LEFT JOIN group_members gm ON gm.group_id = gp.group_id AND gm.user_id = $2
         WHERE n.id = $1`,
        [noteId, userId]
    );

    if (result.rows.length === 0) {
        return null;
    }

    const getPermissionLevel = (permission) => {
        switch (permission) {
            case "READ":
                return 1;
            case "WRITE":
                return 2;
            case "ADMIN":
                return 3;
            default:
                return 0;
        }
    };

    const note = result.rows[0];

    if (note.owner_id === userId) {
        note.permission_level = 3;
        return note;
    }

    let permissionLevel = 0;

    for (const row of result.rows) {
        const userLevel = getPermissionLevel(row.user_permission);
        const groupLevel = getPermissionLevel(row.group_permission);

        permissionLevel = Math.max(
            permissionLevel,
            userLevel,
            groupLevel
        );
    }

    note.permission_level = permissionLevel;

    return note;
};


exports.getNotes = async (req, res) => {
    const result = await db.query(
        `SELECT DISTINCT n.*
         FROM notes n
         LEFT JOIN note_user_permissions up ON up.note_id = n.id AND up.user_id = $1
         LEFT JOIN note_group_permissions gp ON gp.note_id = n.id
         LEFT JOIN group_members gm ON gm.group_id = gp.group_id AND gm.user_id = $1
         WHERE n.owner_id = $1 OR up.id IS NOT NULL OR gm.id IS NOT NULL
         ORDER BY n.updated_at DESC`,
        [req.user.id]
    );
    let notes = [];
    for (const note of result.rows) {
        const perm = await getNotePermission(note.id, req.user.id);
        if (perm && perm.permission_level > 0)
            notes.push(note);
    }

    res.status(200).json(notes);
};


exports.getPinnedNotes = async (req, res) => {
    const result = await db.query(
        `SELECT n.*, p.pinned_at
         FROM user_pinned_notes p
         JOIN notes n ON n.id = p.note_id
         WHERE p.user_id = $1
         ORDER BY p.pinned_at DESC`,
        [req.user.id]
    );
    let notes = [];
    for (const note of result.rows) {
        const perm = await getNotePermission(note.id, req.user.id);
        if (perm && perm.permission_level > 0)
            notes.push(note);
    }

    res.status(200).json(notes);
};


exports.getNoteById = async (req, res) => {
    const note = await getNotePermission(req.params.id, req.user.id);

    if (!note || note.permission_level < 1) {
        return res.status(404).json({
            error: "Nie znaleziono notatki"
        });
    }

    res.status(200).json(note);
};


exports.createNote = async (req, res) => {
    const { title, content } = req.body;

    if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
            error: "Tytuł notatki jest wymagany"
        });
    }

    if (content !== undefined && content !== null &&
        typeof content !== "string") {
        return res.status(400).json({
            error: "Treść notatki musi być tekstem"
        });
    }

    const result = await db.query(
        `INSERT INTO notes (owner_id, title, content)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [req.user.id, title.trim(), content ?? null]
    );

    res.status(201).json({
        message: "Notatka została utworzona",
        note: result.rows[0]
    });
};


exports.updateNote = async (req, res) => {
    const { title, content } = req.body;
    const noteId = req.params.id;

    const note = await getNotePermission(noteId, req.user.id);

    if (!note) {
        return res.status(404).json({
            error: "Nie znaleziono notatki"
        });
    }

    if (note.permission_level < 2) {
        return res.status(403).json({
            error: "Brak uprawnień do edycji notatki"
        });
    }

    if (title === undefined && content === undefined) {
        return res.status(400).json({
            error: "Nie podano danych do aktualizacji"
        });
    }

    if (title !== undefined &&
        (typeof title !== "string" || !title.trim())) {
        return res.status(400).json({
            error: "Tytuł musi być niepustym tekstem"
        });
    }

    if (content !== undefined && content !== null &&
        typeof content !== "string") {
        return res.status(400).json({
            error: "Treść musi być tekstem"
        });
    }

    const result = await db.query(
        `UPDATE notes
         SET title = COALESCE($1, title), content = $2
         WHERE id = $3
         RETURNING *`,
        [
            title === undefined ? null : title.trim(),
            content,
            noteId
        ]
    );

    res.status(200).json({
        message: "Notatka została zaktualizowana",
        note: result.rows[0]
    });
};

exports.deleteNote = async (req, res) => {
    const note = await getNotePermission(req.params.id, req.user.id);

    if (!note) {
        return res.status(404).json({
            error: "Nie znaleziono notatki"
        });
    }

    if (note.permission_level < 3) {
        return res.status(403).json({
            error: "Brak uprawnień do usunięcia notatki"
        });
    }

    await db.query(
        "DELETE FROM notes WHERE id = $1",
        [req.params.id]
    );

    res.status(200).json({
        message: "Notatka została usunięta"
    });
};


exports.searchNotes = async (req, res) => {
    const query = req.query.q;

    if (typeof query !== "string" || !query.trim()) {
        return res.status(400).json({
            error: "Parametr q jest wymagany"
        });
    }

    const result = await db.query(
        `SELECT DISTINCT n.*
         FROM notes n
         LEFT JOIN note_user_permissions up ON up.note_id = n.id AND up.user_id = $1
         LEFT JOIN note_group_permissions gp ON gp.note_id = n.id
         LEFT JOIN group_members gm ON gm.group_id = gp.group_id AND gm.user_id = $1
         WHERE (n.owner_id = $1 OR up.id IS NOT NULL OR gm.id IS NOT NULL)
         AND (n.title ILIKE $2 OR n.content ILIKE $2)
         ORDER BY n.updated_at DESC`,
        [req.user.id, `%${query.trim()}%`]
    );

    res.status(200).json(result.rows);
};


exports.pinNote = async (req, res) => {
    const note = await getNotePermission(req.params.id, req.user.id);

    if (!note || note.permission_level < 1) {
        return res.status(404).json({
            error: "Nie znaleziono notatki"
        });
    }

    await db.query(
        `INSERT INTO user_pinned_notes (user_id, note_id)
         VALUES ($1, $2)
         ON CONFLICT (user_id, note_id) DO NOTHING`,
        [req.user.id, req.params.id]
    );

    res.status(200).json({
        message: "Notatka została przypięta"
    });
};


exports.unpinNote = async (req, res) => {
    const result = await db.query(
        `DELETE FROM user_pinned_notes
         WHERE user_id = $1 AND note_id = $2
         RETURNING id`,
        [req.user.id, req.params.id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({
            error: "Notatka nie jest przypięta"
        });
    }

    res.status(200).json({
        message: "Notatka została odpięta"
    });
};
