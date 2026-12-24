const InformationArticle = require("../models/InformationArticle");

// Fields an admin can set when creating/updating an article
const ARTICLE_FIELDS = [
  "title",
  "description",
  "content",
  "category",
  "image",
  "tags",
  "isPublished",
];

// Basic validation for create/update payloads.
// On update, only provided fields are checked; on create, required fields must exist.
const validateArticle = (body, isUpdate = false) => {
  if (!isUpdate) {
    for (const field of ["title", "description", "content", "category"]) {
      if (!body[field] || !String(body[field]).trim()) {
        return `${field} is required`;
      }
    }
  }
  if (body.tags !== undefined && !Array.isArray(body.tags)) {
    return "tags must be an array of strings";
  }
  if (body.isPublished !== undefined && typeof body.isPublished !== "boolean") {
    return "isPublished must be true or false";
  }
  return null;
};

// @route   GET /api/information
// @desc    List articles. Farmers see only published; admins see all.
//          Supports ?search= (title/content), ?category=, ?published=true|false
// @access  Private (any logged-in user)
const getArticles = async (req, res) => {
  try {
    const isAdmin = req.user.role === "admin";
    const filter = {};

    // Farmers only ever see published articles.
    // Admins see everything unless they explicitly filter.
    if (!isAdmin) {
      filter.isPublished = true;
    } else if (req.query.published !== undefined) {
      filter.isPublished = req.query.published === "true";
    }

    // Search across title and content (case-insensitive)
    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: "i" } },
        { content: { $regex: req.query.search, $options: "i" } },
      ];
    }

    // Category filter
    if (req.query.category) {
      filter.category = { $regex: `^${req.query.category}$`, $options: "i" };
    }

    const articles = await InformationArticle.find(filter)
      .populate("author", "fullName")
      .sort({ createdAt: -1 });

    res.status(200).json({
      status: "success",
      count: articles.length,
      data: articles,
    });
  } catch (error) {
    console.error("Get articles error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching articles",
    });
  }
};

// @route   GET /api/information/:id
// @desc    Get a single article. Farmers can only view published articles.
// @access  Private
const getArticleById = async (req, res) => {
  try {
    const article = await InformationArticle.findById(req.params.id).populate(
      "author",
      "fullName"
    );

    if (!article) {
      return res.status(404).json({ status: "error", message: "Article not found" });
    }

    // Non-admins cannot view unpublished articles
    if (req.user.role !== "admin" && !article.isPublished) {
      return res.status(403).json({
        status: "error",
        message: "This article is not published yet",
      });
    }

    res.status(200).json({ status: "success", data: article });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid article ID" });
    }
    console.error("Get article error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while fetching article",
    });
  }
};

// @route   POST /api/information
// @desc    Create a new article (admin only)
// @access  Private - admin
const createArticle = async (req, res) => {
  try {
    const validationError = validateArticle(req.body);
    if (validationError) {
      return res.status(400).json({ status: "error", message: validationError });
    }

    const articleData = { author: req.user.id }; // author = logged-in admin
    for (const field of ARTICLE_FIELDS) {
      if (req.body[field] !== undefined) articleData[field] = req.body[field];
    }

    const article = await InformationArticle.create(articleData);

    res.status(201).json({
      status: "success",
      message: "Article created successfully",
      data: article,
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Create article error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while creating article",
    });
  }
};

// @route   PUT /api/information/:id
// @desc    Update an article (admin only)
// @access  Private - admin
const updateArticle = async (req, res) => {
  try {
    const article = await InformationArticle.findById(req.params.id);

    if (!article) {
      return res.status(404).json({ status: "error", message: "Article not found" });
    }

    const validationError = validateArticle(req.body, true);
    if (validationError) {
      return res.status(400).json({ status: "error", message: validationError });
    }

    for (const field of ARTICLE_FIELDS) {
      if (req.body[field] !== undefined) article[field] = req.body[field];
    }

    const updated = await article.save();

    res.status(200).json({
      status: "success",
      message: "Article updated successfully",
      data: updated,
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid article ID" });
    }
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ status: "error", message: messages.join(", ") });
    }
    console.error("Update article error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while updating article",
    });
  }
};

// @route   DELETE /api/information/:id
// @desc    Delete an article (admin only)
// @access  Private - admin
const deleteArticle = async (req, res) => {
  try {
    const article = await InformationArticle.findByIdAndDelete(req.params.id);

    if (!article) {
      return res.status(404).json({ status: "error", message: "Article not found" });
    }

    res.status(200).json({
      status: "success",
      message: "Article deleted successfully",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({ status: "error", message: "Invalid article ID" });
    }
    console.error("Delete article error:", error.message);
    res.status(500).json({
      status: "error",
      message: "Something went wrong while deleting article",
    });
  }
};

module.exports = {
  getArticles,
  getArticleById,
  createArticle,
  updateArticle,
  deleteArticle,
};
