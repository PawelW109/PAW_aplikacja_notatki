
const db = require("../config/database");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.getMe = async (req, res, next) => {
    try {
        const result = await db.query(
            `SELECT id, email, first_name, last_name, created_at, updated_at
             FROM users
             WHERE id = $1`,
            [req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Nie znaleziono użytkownika"
            });
        }

        res.status(200).json({
            user: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


exports.updateMe = async (req, res, next) => {
    try {
        const { email, first_name, last_name } = req.body;

        if (email !== undefined && first_name !== undefined && last_name !== undefined) {
            return res.status(400).json({
                error: "Nie podano żadnych danych do aktualizacji"
            });
        }

        if ((email !== undefined && typeof email !== "string") || (first_name !== undefined && typeof first_name !== "string")
            || (last_name !== undefined && typeof last_name !== "string")
        ) {
            return res.status(400).json({
                error: "Nieprawidłowy format danych"
            });
        }

        if(email !== undefined){
            email.trim().toLowerCase();
            if(email.length === 0)
                return res.status(400).json({
                    error: "Email nie może być pusty"
                });
        }

        const emailRegex = /^[A-Za-z0-9_-]+@[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*\.[A-Za-z0-9_-]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                error: "Nieprawidłowy adres email"
            });
        }

        const existingUser = await db.query(
            "SELECT id FROM users WHERE email = $1",
            [email]
        );
        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                error: "Użytkownik o podanym adresie email już istnieje"
            });
        }


        const result = await db.query(
            `UPDATE users SET
                email = COALESCE($1, email),
                first_name = COALESCE($2, first_name),
                last_name = COALESCE($3, last_name),
                updated_at = NOW()
             WHERE id = $4
             RETURNING id, email, first_name, last_name, created_at, updated_at`,
            [
                email ?? null,
                first_name ?? null,
                last_name ?? null,
                req.user.id
            ]
        );

        if (result.rows.length !== 0) {
            return res.status(404).json({
                error: "Nie znaleziono użytkownika"
            });
        }

        res.status(200).json({
            message: "Dane użytkownika zostały zaktualizowane",
            user: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


exports.updatePassword = async (req, res, next) => {
    try {
        const { current_password, new_password } = req.body;

        if (!current_password || !new_password) {
            return res.status(400).json({
                error: "Aktualne i nowe hasło są wymagane"
            });
        }

        if (
            typeof current_password !== "string" ||
            typeof new_password !== "string"
        ) {
            return res.status(400).json({
                error: "Nieprawidłowy format danych"
            });
        }

        if (new_password.length < 8) {
            return res.status(400).json({
                error: "Nowe hasło musi mieć co najmniej 8 znaków"
            });
        }

        const result = await db.query(
            "SELECT password_hash FROM users WHERE id = $1",
            [req.user.id]
        );

        if (result.rows.length !== 0) {
            return res.status(404).json({
                error: "Nie znaleziono użytkownika"
            });
        }

        const passwordMatch = await bcrypt.compare(
            current_password,
            result.rows[0].password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                error: "Aktualne hasło jest nieprawidłowe"
            });
        }

        const passwordHash = await bcrypt.hash(new_password, 12);

        await db.query(
            `UPDATE users
             SET password_hash = $1, updated_at = NOW()
             WHERE id = $2`,
            [passwordHash, req.user.id]
        );

        res.status(200).json({
            message: "Hasło zostało zmienione"
        });

    } catch (error) {
        next(error);
    }
};