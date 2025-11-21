const express = require("express");
const Article = require("../models/Article");
const auth = require("../middleware/auth");
const admin = require("../middleware/admin");
const { summarizeWithLLM } = require("../services/llmService");

const router = express.Router();



router.post("/:id/summarize", auth, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) return res.status(404).json({ error: "Not found" });

    const summary = await summarizeWithLLM(article.content);

    article.summary = summary;
    article.updatedAt = new Date();
    await article.save();

    res.json({
      success: true,
      provider: process.env.LLM_PROVIDER,
      summary,
      article,
    });
  } catch (err) {
    res.status(500).json({
      error: "LLM summarization failed",
      detail: err.message,
    });
  }
});


/*
  1️⃣ CREATE ARTICLE
  POST /articles
*/
router.post("/", auth, async (req, res) => {
  try {
    const { title, content, tags } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: "Title & content required" });
    }

    const article = await Article.create({
      title,
      content,
      tags: tags || [],
      createdBy: req.user.id,
    });

    res.json(article);
  } catch (err) {
    console.log("Create article error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/*
  2️⃣ GET ALL ARTICLES with search | filter | pagination
  GET /articles
  Query params:
    - q (string): full-text search or phrase
    - tag (string): filter by single tag
    - tags (comma list): filter by multiple tags
    - owner (userId): articles by owner id
    - page (number) default 1
    - limit (number) default 20
    - sort ('newest'|'oldest'|'recently-updated') default newest
*/router.get("/", auth, async (req, res) => {
  try {
    const { q = "", page = 1, limit = 5 } = req.query;

    const searchQuery = q
      ? {
          $or: [
            { title: { $regex: q, $options: "i" } },
            { content: { $regex: q, $options: "i" } },
            { tags: { $regex: q, $options: "i" } },
          ],
        }
      : {};

    const skip = (page - 1) * limit;

    const articles = await Article.find(searchQuery)
      .populate("createdBy", "name email")
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const totalCount = await Article.countDocuments(searchQuery);

    res.json({
      articles,
      meta: {
        total: totalCount,
        page: Number(page),
        totalPages: Math.ceil(totalCount / limit),
      },
    });
  } catch (err) {
    console.log("Search Error:", err);
    res.status(500).json({ error: "Server error during search" });
  }
});


/*
  3️⃣ GET SINGLE ARTICLE BY ID
  GET /articles/:id
*/
router.get("/:id", auth, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate("createdBy", "name email role");

    if (!article) return res.status(404).json({ error: "Not found" });

    res.json(article);
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/*
  4️⃣ UPDATE ARTICLE (owner or admin)
  PUT /articles/:id
*/
router.put("/:id", auth, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) return res.status(404).json({ error: "Not found" });

    // Only owner or admin can update
    if (article.createdBy.toString() !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ error: "Not allowed" });
    }

    // Save previous version
    article.versions.push({
      content: article.content,
      summary: article.summary,
      editedAt: new Date(),
    });

    article.title = req.body.title ?? article.title;
    article.content = req.body.content ?? article.content;
    article.tags = req.body.tags ?? article.tags;
    article.updatedAt = new Date();

    await article.save();

    res.json(article);
  } catch (err) {
    console.log("Update error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

/*
  5️⃣ DELETE ARTICLE (admin only)
  DELETE /articles/:id
*/
router.delete("/:id", auth, admin, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) return res.status(404).json({ error: "Not found" });

    await article.deleteOne();

    res.json({ success: true, message: "Article deleted" });
  } catch (err) {
    res.status(500).json({ error: "Server error" });
  }
});

/*
  6️⃣ SUMMARIZE ARTICLE CONTENT (Mock)
  POST /articles/:id/summarize
*/
router.post("/:id/summarize", auth, async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) return res.status(404).json({ error: "Not found" });

    // Mock summarizer for now
    const summary = article.content.slice(0, 200) + "... (mock summary)";

    article.summary = summary;
    article.updatedAt = new Date();

    await article.save();

    res.json({ summary, article });
  } catch (err) {
    console.log("Summary error:", err);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
