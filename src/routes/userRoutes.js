const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");
const userController = require("../controllers/userController");

// GET PROFILE -> semua role yang login
router.get(
  "/profile",
  auth,
  checkRole(["admin", "gudang", "purchasing", "manajer"]),
  userController.getProfile,
);

// GET ALL USERS -> admin only
router.get("/", auth, checkRole(["admin"]), userController.getAllUsers);

// UPDATE ROLE USER -> admin only
router.put(
  "/:id/role",
  auth,
  checkRole(["admin"]),
  userController.updateUserRole,
);

// DELETE USER -> admin only
router.delete("/:id", auth, checkRole(["admin"]), userController.deleteUser);

module.exports = router;
