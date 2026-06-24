const express = require("express");
const router = express.Router();

const purchaseOrderController = require("../controllers/purchaseOrderController");
const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");

// CREATE PO -> admin & purchasing
router.post(
  "/",
  auth,
  checkRole(["admin", "purchasing"]),
  purchaseOrderController.createPurchaseOrder
);

// READ PO -> monitoring
router.get(
  "/",
  auth,
  checkRole([
    "admin",
    "purchasing",
    "manager"
  ]),
  purchaseOrderController.getPurchaseOrder
);

// UPDATE STATUS -> admin & purchasing
router.put(
  "/:id",
  auth,
  checkRole(["admin", "purchasing"]),
  purchaseOrderController.updateStatusPurchaseOrder
);

module.exports = router;