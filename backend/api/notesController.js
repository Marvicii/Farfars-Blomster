/**
 * Notes Controller
 *
 * Manages worker notes - quick internal notes for workers to store information.
 * Supports create, read, update, and delete operations with automatic cleanup.
 *
 * Main Features:
 * - User-specific notes (each worker has their own notes)
 * - Auto-delete notes older than 2 months
 * - Include user info with notes for context
 * - Full CRUD operations
 *
 * API Endpoints:
 * - GET /: Fetch all notes for authenticated user
 * - POST /: Create or update a note
 * - DELETE /:id: Delete a specific note
 *
 * Authentication: All endpoints require user to be logged in
 */

import express from "express";
import { repositories } from "../utils/repository.js";
import { authenticate } from "../middleware/authMiddleware.js";

const router = express.Router();

// ============================================
// GET / - Fetch User Notes
// ============================================

/**
 * Fetch all notes for authenticated user
 *
 * Includes automatic cleanup:
 * - Deletes notes older than 2 months
 * - Keeps recent notes for the user
 *
 * Returns: Array of notes with user information
 * Access: Authenticated users only
 */
router.get("/", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;

    // Cleanup: Delete notes older than 2 months
    const twoMonthsAgo = new Date();
    twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);

    const noteRepo = repositories.Note();

    // Delete old notes
    await noteRepo
      .createQueryBuilder()
      .delete()
      .where("updated_at < :cutoffDate", { cutoffDate: twoMonthsAgo })
      .execute();

    // Fetch remaining notes for this user, sorted by most recent
    const notes = await noteRepo.find({
      where: { user_id: userId },
      order: { updated_at: "DESC" },
    });

    // Get user info to include with notes
    const user = await repositories.User().findOneBy({
      id: userId,
    });

    // Map notes to include user name
    const notesWithUser = notes.map((note) => ({
      ...note,
      userName: user?.name || "Unknown",
    }));

    return res.json(notesWithUser);
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to fetch notes" });
  }
});

// ============================================
// POST / - Create or Update Note
// ============================================

/**
 * Create new note or update existing note
 *
 * Request body:
 * - content (required): Note text to save
 * - id (optional): If provided, updates existing note instead of creating
 *
 * Validation:
 * - Content must be non-empty string
 *
 * Returns: Created or updated note object
 * Access: Authenticated users only
 */
router.post("/", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const { id, content } = req.body;

    // Validate content
    if (!content || typeof content !== "string" || !content.trim()) {
      return res
        .status(400)
        .json({ error: "Content is required and must be non-empty" });
    }

    const noteRepo = repositories.Note();

    let note;
    if (id) {
      // Update existing note (verify user owns it)
      await noteRepo.update(
        { id, user_id: userId },
        { content: content.trim() }
      );
      note = await noteRepo.findOneBy({ id, user_id: userId });
    } else {
      // Create new note for this user
      note = await noteRepo.save({ user_id: userId, content: content.trim() });
    }

    if (!note) {
      return res
        .status(404)
        .json({ error: "Note not found or not authorized" });
    }
    return res.status(id ? 200 : 201).json(note);
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to save note" });
  }
});

// ============================================
// DELETE /:id - Delete Note
// ============================================

/**
 * Delete a specific note
 *
 * Parameters:
 * - id (URL): Note ID to delete
 *
 * Security: User can only delete their own notes
 *
 * Returns: Success message
 * Access: Authenticated users only
 */
router.delete("/:id", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const noteId = parseInt(req.params.id, 10);

    const noteRepo = repositories.Note();
    const note = await noteRepo.findOneBy({ id: noteId, user_id: userId });

    if (!note) {
      return res
        .status(404)
        .json({ error: "Note not found or not authorized" });
    }

    await noteRepo.remove(note);
    return res.json({ success: true, message: "Note deleted" });
  } catch (err) {
    return res
      .status(500)
      .json({ error: err.message || "Failed to delete note" });
  }
});

export default router;
