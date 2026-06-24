const express = require("express");
const router = express.Router();

const supplierController = require("../controllers/suppliersController");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// CREATE -> admin & purchasing
router.post(
  "/",
  auth,
  checkRole(["admin", "purchasing"]),
  supplierController.createSupplier,
);

// READ ALL -> semua role
router.get(
  "/",
  auth,
  checkRole(["admin", "gudang", "purchasing", "manajer"]),
  supplierController.getSupplier,
);

// UPDATE -> admin & purchasing
router.put(
  "/:id",
  auth,
  checkRole(["admin", "purchasing"]),
  supplierController.updateSupplier,
);

// DELETE -> admin only
router.delete(
  "/:id",
  auth,
  checkRole(["admin"]),
  supplierController.deleteSupplier,
);

module.exports = router;
