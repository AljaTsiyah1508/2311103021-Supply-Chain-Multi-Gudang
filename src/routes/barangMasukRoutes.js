const express = require("express");
const router = express.Router();

const barangMasukController = require("../controllers/barangMasukController");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// CREATE -> admin & gudang
router.post(
  "/",
  auth,
  checkRole(["admin", "gudang"]),
  barangMasukController.createBarangMasuk,
);

// READ ALL -> tambah purchasing & manajer
router.get(
  "/",
  auth,
  checkRole(["admin", "gudang", "purchasing", "manajer"]),
  barangMasukController.getBarangMasuk,
);

module.exports = router;
