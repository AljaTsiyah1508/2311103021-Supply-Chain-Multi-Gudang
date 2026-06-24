const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

// ═════════════════════════════════════
// MIDDLEWARE GLOBAL
// ═════════════════════════════════════
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ═════════════════════════════════════
// IMPORT MIDDLEWARE
// ═════════════════════════════════════
const auth = require("./middleware/auth");
const checkRole = require("./middleware/checkRole");
const errorHandler = require("./middleware/errorHandler");

// ═════════════════════════════════════
// PUBLIC ROUTES (No Authentication)
// ═════════════════════════════════════
const authRoutes = require("./routes/authRoutes");
app.use("/api/auth", authRoutes);

// ═════════════════════════════════════
// PROTECTED ROUTES (Require JWT Token)
// ═════════════════════════════════════

// Apply auth middleware ke semua route berikut
app.use("/api", auth);

const barangRoutes = require("./routes/barangRoutes");
app.use("/api/barang", barangRoutes);

const suppliersRoutes = require("./routes/suppliersRoutes");
app.use("/api/supplier", suppliersRoutes);

const gudangRoutes = require("./routes/gudangRoutes");
app.use("/api/gudang", gudangRoutes);

const stokGudangRoutes = require("./routes/stokGudangRoutes");
app.use("/api/stok-gudang", stokGudangRoutes);

const barangMasukRoutes = require("./routes/barangMasukRoutes");
app.use("/api/barang-masuk", barangMasukRoutes);

const barangKeluarRoutes = require("./routes/barangKeluarRoutes");
app.use("/api/barang-keluar", barangKeluarRoutes);

const mutasiGudangRoutes = require("./routes/mutasiGudangRoutes");
app.use("/api/mutasi", mutasiGudangRoutes);

const purchaseOrderRoutes = require("./routes/purchaseOrderRoutes");
app.use("/api/purchase-order", purchaseOrderRoutes);

const laporanRoutes = require("./routes/laporanRoutes");
app.use("/api/laporan", checkRole("admin", "manajer"), laporanRoutes);

const riwayatRoutes = require("./routes/riwayatRoutes");
app.use("/api/riwayat", riwayatRoutes);

const userRoutes = require("./routes/userRoutes");
app.use("/api/user", userRoutes);

const auditLogRoutes = require("./routes/auditLogRoutes");
app.use("/api/audit-log", checkRole("admin"), auditLogRoutes);

// ═════════════════════════════════════
// ERROR HANDLING
// ═════════════════════════════════════

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.path} tidak ditemukan`,
  });
});

// Global error handler (harus paling akhir)
app.use(errorHandler);

// ═════════════════════════════════════
// START SERVER
// ═════════════════════════════════════
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});
