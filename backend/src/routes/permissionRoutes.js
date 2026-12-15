
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const permissionController = require("../controllers/permissionController");

router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Permissions
 *   description: Zarządzanie uprawnieniami użytkowników do notatek
 */

/**
 * @swagger
 * /api/notes/{id}/permissions/users:
 *   get:
 *     summary: Pobranie listy użytkowników z dostępem do notatki
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Lista użytkowników z uprawnieniami
 *       403:
 *         description: Brak uprawnień administracyjnych
 *       404:
 *         description: Nie znaleziono notatki
 */
router.get("/:id/permissions/users", permissionController.getUserPermissions);

/**
 * @swagger
 * /api/notes/{id}/permissions/users:
 *   post:
 *     summary: Udostępnienie notatki użytkownikowi
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - permission
 *             properties:
 *               user_id:
 *                 type: string
 *                 format: uuid
 *               permission:
 *                 type: string
 *                 enum: [READ, WRITE, ADMIN]
 *     responses:
 *       201:
 *         description: Uprawnienia zostały nadane
 *       400:
 *         description: Nieprawidłowe dane
 *       403:
 *         description: Brak uprawnień administracyjnych
 *       404:
 *         description: Nie znaleziono notatki lub użytkownika
 *       409:
 *         description: Użytkownik ma już nadane uprawnienia
 */
router.post("/:id/permissions/users", permissionController.grantUserPermission);

/**
 * @swagger
 * /api/notes/{id}/permissions/users/{userId}:
 *   put:
 *     summary: Zmiana poziomu uprawnień użytkownika
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - permission
 *             properties:
 *               permission:
 *                 type: string
 *                 enum: [READ, WRITE, ADMIN]
 *     responses:
 *       200:
 *         description: Uprawnienia zostały zmienione
 *       400:
 *         description: Nieprawidłowe dane
 *       403:
 *         description: Brak uprawnień administracyjnych
 *       404:
 *         description: Nie znaleziono notatki lub uprawnień
 */
router.put("/:id/permissions/users/:userId", permissionController.updateUserPermission);

/**
 * @swagger
 * /api/notes/{id}/permissions/users/{userId}:
 *   delete:
 *     summary: Odebranie użytkownikowi dostępu do notatki
 *     tags: [Permissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Dostęp został odebrany
 *       403:
 *         description: Brak uprawnień administracyjnych
 *       404:
 *         description: Nie znaleziono notatki lub uprawnień
 */
router.delete("/:id/permissions/users/:userId", permissionController.removeUserPermission);

module.exports = router;
