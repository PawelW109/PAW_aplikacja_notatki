
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const noteController = require("../controllers/noteController");

router.use(authMiddleware);

/**
 * @swagger
 * tags:
 *   name: Notes
 *   description: Zarządzanie notatkami
 */

/**
 * @swagger
 * /api/notes:
 *   get:
 *     summary: Pobiera listę dostępnych notatek
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista notatek
 *       401:
 *         description: Brak lub nieprawidłowy token
 */
router.get("/", noteController.getNotes);

/**
 * @swagger
 * /api/notes/pinned:
 *   get:
 *     summary: Pobiera przypięte notatki użytkownika
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Lista przypiętych notatek
 *       401:
 *         description: Brak lub nieprawidłowy token
 */
router.get("/pinned", noteController.getPinnedNotes);

/**
 * @swagger
 * /api/notes/search:
 *   get:
 *     summary: Wyszukuje dostępne notatki
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema:
 *           type: string
 *         description: Fraza wyszukiwania
 *     responses:
 *       200:
 *         description: Lista znalezionych notatek
 *       400:
 *         description: Nie podano frazy wyszukiwania
 *       401:
 *         description: Brak lub nieprawidłowy token
 */
router.get("/search", noteController.searchNotes);

/**
 * @swagger
 * /api/notes/{id}:
 *   get:
 *     summary: Pobiera szczegóły notatki
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID notatki
 *     responses:
 *       200:
 *         description: Dane notatki
 *       401:
 *         description: Brak lub nieprawidłowy token
 *       404:
 *         description: Nie znaleziono notatki lub brak dostępu
 */
router.get("/:id", noteController.getNoteById);

/**
 * @swagger
 * /api/notes:
 *   post:
 *     summary: Tworzy nową notatkę
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *                 example: Moja notatka
 *               content:
 *                 type: string
 *                 nullable: true
 *                 example: Treść notatki
 *     responses:
 *       201:
 *         description: Notatka została utworzona
 *       400:
 *         description: Nieprawidłowe dane
 *       401:
 *         description: Brak lub nieprawidłowy token
 */
router.post("/", noteController.createNote);

/**
 * @swagger
 * /api/notes/{id}:
 *   put:
 *     summary: Aktualizuje notatkę
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID notatki
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Zaktualizowany tytuł
 *               content:
 *                 type: string
 *                 nullable: true
 *                 example: Zaktualizowana treść
 *     responses:
 *       200:
 *         description: Notatka została zaktualizowana
 *       400:
 *         description: Nieprawidłowe dane
 *       401:
 *         description: Brak lub nieprawidłowy token
 *       403:
 *         description: Brak uprawnień do edycji
 *       404:
 *         description: Nie znaleziono notatki
 */
router.put("/:id", noteController.updateNote);

/**
 * @swagger
 * /api/notes/{id}:
 *   delete:
 *     summary: Usuwa notatkę
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID notatki
 *     responses:
 *       200:
 *         description: Notatka została usunięta
 *       401:
 *         description: Brak lub nieprawidłowy token
 *       403:
 *         description: Brak uprawnień do usunięcia
 *       404:
 *         description: Nie znaleziono notatki
 */
router.delete("/:id", noteController.deleteNote);

/**
 * @swagger
 * /api/notes/{id}/pin:
 *   post:
 *     summary: Przypina notatkę
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID notatki
 *     responses:
 *       200:
 *         description: Notatka została przypięta
 *       401:
 *         description: Brak lub nieprawidłowy token
 *       404:
 *         description: Nie znaleziono notatki lub brak dostępu
 *
 *   delete:
 *     summary: Odpina notatkę
 *     tags: [Notes]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID notatki
 *     responses:
 *       200:
 *         description: Notatka została odpięta
 *       401:
 *         description: Brak lub nieprawidłowy token
 *       404:
 *         description: Notatka nie jest przypięta
 */
router.post("/:id/pin", noteController.pinNote);
router.delete("/:id/pin", noteController.unpinNote);

module.exports = router;
