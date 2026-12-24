const express = require("express");
const {
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
} = require("../controllers/informationController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// Viewing routes - any logged-in user (controller enforces published-only for non-admins)
router.get("/", protect, getArticles);
router.get("/:id", protect, getArticleById);

// Admin-only management routes
router.post("/", protect, authorize("admin"), createArticle);
router.put("/:id", protect, authorize("admin"), updateArticle);
router.delete("/:id", protect, authorize("admin"), deleteArticle);

module.exports = router;
