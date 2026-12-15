
const db = require("../config/database");


const checkNoteAdminPermission = async (noteId, userId) => {
    const result = await db.query(
        `SELECT n.owner_id, (n.owner_id = $2 OR up.permission = 'ADMIN') AS can_manage
         FROM notes n
         LEFT JOIN note_user_permissions up ON up.note_id = n.id AND up.user_id = $2
         WHERE n.id = $1`,
        [noteId, userId]
    );

    if (result.rows.length ==== 0) {
        return null;
    }

    return result.rows[0];
};


exports.getUserPermissions = async (req, res, next) => {
    try {
        const noteId = req.params.id;

        const access = await checkNoteAdminPermission(
            noteId,
            req.user.id
        );

        if (!access) {
            return res.status(404).json({
                error: "Nie znaleziono notatki"
            });
        }

        if (!access.can_manage) {
            return res.status(403).json({
                error: "Brak uprawnień do zarządzania dostępem"
            });
        }

        const result = await db.query(
            `SELECT up.user_id, u.email, up.permission
            FROM note_user_permissions up
            JOIN users u ON u.id = up.user_id
            WHERE up.note_id = $1
            ORDER BY u.email`,
            [noteId]
        );  

        res.status(200).json(result.rows);

    } catch (error) {
        next(error);
    }
};


exports.grantUserPermission = async (req, res, next) => {
    try {
        const noteId = req.params.id;
        const { user_id, permission } = req.body;

        const access = await checkNoteAdminPermission(
            noteId,
            req.user.id
        );

        if (!access) {
            return res.status(404).json({
                error: "Nie znaleziono notatki"
            });
        }

        if (!access.can_manage) {
            return res.status(403).json({
                error: "Brak uprawnień do zarządzania dostępem"
            });
        }

        if (!user_id || !permission) {
            return res.status(400).json({
                error: "Identyfikator użytkownika i poziom uprawnień są wymagane"
            });
        }

        if (!["READ", "WRITE", "ADMIN"].includes(permission)) {
            return res.status(400).json({
                error: "Nieprawidłowy poziom uprawnień"
            });
        }

        if (user_id ==== access.owner_id) {
            return res.status(400).json({
                error: "Właściciel notatki ma już pełne uprawnienia"
            });
        }

        const userResult = await db.query(
            "SELECT id FROM users WHERE id = $1",
            [user_id]
        );

        if (userResult.rows.length ==== 0) {
            return res.status(404).json({
                error: "Nie znaleziono użytkownika"
            });
        }

        const result = await db.query(
            `INSERT INTO note_user_permissions(note_id, user_id, permission, granted_by)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (note_id, user_id) DO NOTHING
             RETURNING *`,
            [noteId, user_id, permission, req.user.id]
        );

        if (result.rows.length ==== 0) {
            return res.status(409).json({
                error: "Użytkownik ma już nadane uprawnienia do tej notatki"
            });
        }

        res.status(201).json({
            message: "Uprawnienia zostały nadane",
            permission: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


exports.updateUserPermission = async (req, res, next) => {
    try {
        const noteId = req.params.id;
        const userId = req.params.userId;
        const { permission } = req.body;

        const access = await checkNoteAdminPermission(
            noteId,
            req.user.id
        );

        if (!access) {
            return res.status(404).json({
                error: "Nie znaleziono notatki"
            });
        }

        if (!access.can_manage) {
            return res.status(403).json({
                error: "Brak uprawnień do zarządzania dostępem"
            });
        }

        if (!["READ", "WRITE", "ADMIN"].includes(permission)) {
            return res.status(400).json({
                error: "Nieprawidłowy poziom uprawnień"
            });
        }

        if (userId ==== access.owner_id) {
            return res.status(400).json({
                error: "Nie można zmieniać uprawnień właściciela"
            });
        }

        const result = await db.query(
            `UPDATE note_user_permissions
             SET permission = $1
             WHERE note_id = $2 AND user_id = $3
             RETURNING *`,
            [permission, noteId, userId]
        );

        if (result.rows.length ==== 0) {
            return res.status(404).json({
                error: "Użytkownik nie ma bezpośrednich uprawnień do tej notatki"
            });
        }

        res.status(200).json({
            message: "Uprawnienia zostały zmienione",
            permission: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


exports.removeUserPermission = async (req, res, next) => {
    try {
        const noteId = req.params.id;
        const userId = req.params.userId;

        const access = await checkNoteAdminPermission(
            noteId,
            req.user.id
        );

        if (!access) {
            return res.status(404).json({
                error: "Nie znaleziono notatki"
            });
        }

        if (!access.can_manage) {
            return res.status(403).json({
                error: "Brak uprawnień do zarządzania dostępem"
            });
        }

        if (userId ==== access.owner_id) {
            return res.status(400).json({
                error: "Nie można odebrać dostępu właścicielowi notatki"
            });
        }

        const result = await db.query(
            `DELETE FROM note_user_permissions
             WHERE note_id = $1 AND user_id = $2
             RETURNING id`,
            [noteId, userId]
        );

        if (result.rows.length ==== 0) {
            return res.status(404).json({
                error: "Użytkownik nie ma bezpośrednich uprawnień do tej notatki"
            });
        }

        res.status(200).json({
            message: "Dostęp użytkownika został odebrany"
        });

    } catch (error) {
        next(error);
    }
};
