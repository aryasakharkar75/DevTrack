const express = require("express");
const Issue = require("../models/Issue");

const router = express.Router();

function normalizeTags(tags) {
  if (!Array.isArray(tags)) return [];
  return [...new Set(tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean))];
}

// GET /api/issues/stats
router.get("/stats", async (_req, res, next) => {
  try {
    const grouped = await Issue.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const stats = { todo: 0, "in-progress": 0, done: 0, total: 0 };
    for (const item of grouped) {
      if (Object.prototype.hasOwnProperty.call(stats, item._id)) {
        stats[item._id] = item.count;
        stats.total += item.count;
      }
    }
    res.json({ success: true, data: stats });
  } catch (err) {
    next(err);
  }
});

// GET /api/issues
router.get("/", async (req, res, next) => {
  try {
    const { status, priority, tag, search } = req.query;
    const filter = {};
    if (status && status !== "all") filter.status = status;
    if (priority && priority !== "all") filter.priority = priority;
    if (tag && tag !== "all") filter.tags = tag.toLowerCase();
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), "i");
      filter.$or = [{ title: regex }, { description: regex }, { assignee: regex }];
    }

    const issues = await Issue.find(filter).sort({ updatedAt: -1 });
    res.json({ success: true, count: issues.length, data: issues });
  } catch (err) {
    next(err);
  }
});

// GET /api/issues/:id
router.get("/:id", async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      const err = new Error("Issue not found");
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: issue });
  } catch (err) {
    next(err);
  }
});

// POST /api/issues
router.post("/", async (req, res, next) => {
  try {
    const { title, description, status, priority, tags, assignee } = req.body;
    const issue = await Issue.create({
      title,
      description,
      status,
      priority,
      tags: normalizeTags(tags),
      assignee: assignee && assignee.trim() ? assignee.trim() : "Unassigned",
    });
    res.status(201).json({ success: true, data: issue });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/issues/:id
router.patch("/:id", async (req, res, next) => {
  try {
    const updates = { ...req.body };
    if (updates.tags !== undefined) updates.tags = normalizeTags(updates.tags);
    if (updates.assignee !== undefined) {
      updates.assignee = updates.assignee.trim() || "Unassigned";
    }

    const issue = await Issue.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!issue) {
      const err = new Error("Issue not found");
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, data: issue });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/issues/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const issue = await Issue.findByIdAndDelete(req.params.id);
    if (!issue) {
      const err = new Error("Issue not found");
      err.statusCode = 404;
      return next(err);
    }
    res.json({ success: true, message: "Issue deleted" });
  } catch (err) {
    next(err);
  }
});

// POST /api/issues/:id/comments
router.post("/:id/comments", async (req, res, next) => {
  try {
    const { author, text } = req.body;
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      const err = new Error("Issue not found");
      err.statusCode = 404;
      return next(err);
    }
    issue.comments.push({ author, text });
    await issue.save();
    res.status(201).json({ success: true, data: issue });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
