const express = require("express");
const router = express.Router();

const riwayatController = require("../controllers/riwayatController");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// READ RIWAYAT
router.get(
  "/",
  auth,
  checkRole([
    "admin",
    "manager",
    "gudang"
  ]),
  riwayatController.getRiwayat
);

module.exports = router;