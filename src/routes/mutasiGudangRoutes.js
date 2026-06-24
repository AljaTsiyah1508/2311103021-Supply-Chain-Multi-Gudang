const express = require("express");
const router = express.Router();

const mutasiGudangController = require("../controllers/mutasiGudangController");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// CREATE -> admin & gudang
router.post(
  "/",
  auth,
  checkRole(["admin", "gudang"]),
  mutasiGudangController.createMutasiGudang
);

// READ -> monitoring
router.get(
  "/",
  auth,
  checkRole([
    "admin",
    "user",
    "gudang",
    "manager"
  ]),
  mutasiGudangController.getMutasiGudang
);

module.exports = router;