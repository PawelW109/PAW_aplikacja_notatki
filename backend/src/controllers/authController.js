
const db = require("../config/database");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async (req, res) => {
    try {
        const { email, password, first_name, last_name } = req.body;

        console.log(email, password, first_name, last_name)

        if (!email || !password) {
            return res.status(400).json({
                error: "Email i hasło są wymagane"
            });
        }

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                error: "Nieprawidłowy format danych"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const emailRegex = /^[A-Za-z0-9_-]+@[A-Za-z0-9_-]+(\.[A-Za-z0-9_-]+)*\.[A-Za-z0-9_-]+$/;

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                error: "Nieprawidłowy adres email"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                error: "Hasło musi mieć co najmniej 8 znaków"
            });
        }

        const existingUser = await db.query(
            "SELECT id FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (existingUser.rows.length > 0) {
            return res.status(409).json({
                error: "Użytkownik o podanym adresie email już istnieje"
            });
        }

        const passwordHash = await bcrypt.hash(password, 12);

        const result = await db.query(
            `INSERT INTO users (email, password_hash, first_name, last_name)
             VALUES ($1, $2, $3, $4)
             RETURNING id, email, first_name, last_name, created_at`,
            [
                normalizedEmail,
                passwordHash,
                first_name || null,
                last_name || null
            ]
        );

        res.status(201).json({
            message: "Konto zostało utworzone",
            user: result.rows[0]
        });

    } catch (error) {
        console.error("Błąd rejestracji:", error);

        res.status(500).json({
            error: "Błąd serwera podczas rejestracji"
        });
    }
};


exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                error: "Email i hasło są wymagane"
            });
        }

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                error: "Nieprawidłowy format danych"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const result = await db.query(
            "SELECT * FROM users WHERE email = $1",
            [normalizedEmail]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({
                error: "Nieprawidłowy email lub hasło"
            });
        }

        const user = result.rows[0];

        const passwordMatch = await bcrypt.compare(
            password,
            user.password_hash
        );

        if (!passwordMatch) {
            return res.status(401).json({
                error: "Nieprawidłowy email lub hasło"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                email: user.email
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1h"
            }
        );

        res.status(200).json({
            message: "Zalogowano pomyślnie",
            token,
            user: {
                id: user.id,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name
            }
        });

    } catch (error) {
        console.error("Błąd logowania:", error);

        res.status(500).json({
            error: "Błąd serwera podczas logowania"
        });
    }
};
