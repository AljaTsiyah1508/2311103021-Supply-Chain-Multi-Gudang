const express = require("express");
const router = express.Router();

const barangKeluarController = require("../controllers/barangKeluarController");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// CREATE -> admin & gudang
router.post(
  "/",
  auth,
  checkRole(["admin", "gudang"]),
  barangKeluarController.createBarangKeluar,
);

// READ ALL -> tambah purchasing & manajer
router.get(
  "/",
  auth,
  checkRole(["admin", "gudang", "purchasing", "manajer"]),
  barangKeluarController.getBarangKeluar,
);

module.exports = router;
