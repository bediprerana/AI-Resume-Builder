const express = require("express");

const {
  generateProjectDescription,
  improveAchievement, generateSkills,
} = require("../controllers/aiController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/generate-project",
  protect,
  generateProjectDescription
);

router.post(
  "/improve-achievement",
  protect,
  improveAchievement
);

router.post("/generate-skills", protect, generateSkills);

module.exports = router;