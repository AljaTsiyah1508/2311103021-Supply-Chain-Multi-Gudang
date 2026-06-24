const express = require("express");
const router = express.Router();

const stokGudangController = require("../controllers/stokGudangController");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// CREATE -> admin & gudang
router.post(
  "/",
  auth,
  checkRole(["admin", "gudang"]),
  stokGudangController.createStokGudang
);

// READ -> monitoring stok
router.get(
  "/",
  auth,
  checkRole([
    "admin",
    "user",
    "gudang",
    "manager"
  ]),
  stokGudangController.getStokGudang
);

// UPDATE -> admin & gudang
router.put(
  "/:id",
  auth,
  checkRole(["admin", "gudang"]),
  stokGudangController.updateStokGudang
);

// DELETE -> admin only
router.delete(
  "/:id",
  auth,
  checkRole(["admin"]),
  stokGudangController.deleteStokGudang
);

module.exports = router;