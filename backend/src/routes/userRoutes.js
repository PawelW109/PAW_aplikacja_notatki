
const express = require("express");
const router = express.Router();

const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

/**
 * @swagger
 * tags:
 *   name: Users
 *   description: Zarządzanie danymi użytkownika
 */

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Pobranie danych zalogowanego użytkownika
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dane użytkownika zostały pobrane
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                       format: uuid
 *                     email:
 *                       type: string
 *                       example: jan@example.com
 *                     first_name:
 *                       type: string
 *                       example: Jan
 *                     last_name:
 *                       type: string
 *                       example: Kowalski
 *                     created_at:
 *                       type: string
 *                       format: date-time
 *                     updated_at:
 *                       type: string
 *                       format: date-time
 *       401:
 *         description: Brak lub nieprawidłowy token autoryzacyjny
 *       404:
 *         description: Nie znaleziono użytkownika
 */
router.get("/me", authMiddleware, userController.getMe);


/**
 * @swagger
 * /api/users/me:
 *   put:
 *     summary: Edycja danych zalogowanego użytkownika
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 example: nowy@example.com
 *               first_name:
 *                 type: string
 *                 example: Adam
 *               last_name:
 *                 type: string
 *                 example: Nowak
 *             minProperties: 1
 *     responses:
 *       200:
 *         description: Dane użytkownika zostały zaktualizowane
 *       400:
 *         description: Nieprawidłowe lub puste dane
 *       401:
 *         description: Brak lub nieprawidłowy token autoryzacyjny
 *       404:
 *         description: Nie znaleziono użytkownika
 *       409:
 *         description: Podany adres email jest już zajęty
 */
router.put("/me", authMiddleware, userController.updateMe);


/**
 * @swagger
 * /api/users/me/password:
 *   put:
 *     summary: Zmiana hasła zalogowanego użytkownika
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - current_password
 *               - new_password
 *             properties:
 *               current_password:
 *                 type: string
 *                 format: password
 *                 example: starehaslo123
 *               new_password:
 *                 type: string
 *                 format: password
 *                 minLength: 8
 *                 example: nowehaslo123
 *     responses:
 *       200:
 *         description: Hasło zostało zmienione
 *       400:
 *         description: Brak wymaganych danych lub nowe hasło jest za krótkie
 *       401:
 *         description: Brak tokenu lub nieprawidłowe aktualne hasło
 *       404:
 *         description: Nie znaleziono użytkownika
 */
router.put("/me/password", authMiddleware, userController.updatePassword);

module.exports = router;
