const express = require("express");
const userService = require("../services/userService");

const router = express.Router();

router.get("/", async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const requestedLimit = Number.parseInt(req.query.limit, 10) || 10;
    const limit = Math.min(100, Math.max(1, requestedLimit));
    const result = await userService.list({ page, limit });
    res.json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const { user, cache } = await userService.findById(req.params.id);
    res.setHeader("x-cache", cache);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const allowedFields = ["name", "email"];
    const updates = {};
    for (const field of allowedFields) {
      if (typeof req.body[field] === "string") updates[field] = req.body[field].trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide a name or email to update"
      });
    }

    const user = await userService.update(req.params.id, updates);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

module.exports = router;