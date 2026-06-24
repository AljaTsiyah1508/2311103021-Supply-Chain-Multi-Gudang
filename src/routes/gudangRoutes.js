const express = require("express");
const router = express.Router();

const gudangController = require("../controllers/gudangController");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// CREATE -> admin only
router.post("/", auth, checkRole(["admin"]), gudangController.createGudang);

// READ ALL -> semua role
router.get(
  "/",
  auth,
  checkRole(["admin", "gudang", "purchasing", "manajer"]),
  gudangController.getGudang,
);

// UPDATE -> admin only
router.put("/:id", auth, checkRole(["admin"]), gudangController.updateGudang);

// DELETE -> admin only
router.delete(
  "/:id",
  auth,
  checkRole(["admin"]),
  gudangController.deleteGudang,
);

module.exports = router;
