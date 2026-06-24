const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth");
const checkRole = require("../middleware/checkRole");
const auditLogController = require("../controllers/auditLogController");

router.get(
  "/",
  auth,
  checkRole("admin"),
  auditLogController.getAuditLog,
);

module.exports = router;
