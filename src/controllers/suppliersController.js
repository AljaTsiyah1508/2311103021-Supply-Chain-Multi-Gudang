// controllers/suppliersController.js — REVISI
const db = require("../config/database");
const { logActivity } = require("./auditLogController");

// CREATE SUPPLIER
exports.createSupplier = (req, res) => {
  const { nama_supplier, alamat, telepon } = req.body;

  if (!nama_supplier || !alamat || !telepon) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }

  db.query(
    "INSERT INTO suppliers (nama_supplier, alamat, telepon) VALUES (?, ?, ?)",
    [nama_supplier, alamat, telepon],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      logActivity(
        req.user.id,
        "CREATE_SUPPLIER",
        `Menambahkan supplier: ${nama_supplier}`,
      );
      res.status(201).json({ message: "Supplier berhasil ditambahkan" });
    },
  );
};

// READ ALL SUPPLIER — dengan search & pagination
exports.getSupplier = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || "";
  const keyword = `%${search}%`;

  db.query(
    "SELECT COUNT(*) AS total FROM suppliers WHERE nama_supplier LIKE ? OR telepon LIKE ?",
    [keyword, keyword],
    (err, countResult) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      const total = countResult[0].total;

      db.query(
        "SELECT * FROM suppliers WHERE nama_supplier LIKE ? OR telepon LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?",
        [keyword, keyword, limit, offset],
        (err, results) => {
          if (err) {
            return res
              .status(500)
              .json({
                message: "Terjadi kesalahan server",
                error: err.message,
              });
          }

          res.json({
            data: results,
            pagination: {
              total,
              page,
              limit,
              totalPages: Math.ceil(total / limit),
            },
          });
        },
      );
    },
  );
};

// UPDATE SUPPLIER
exports.updateSupplier = (req, res) => {
  const { id } = req.params;
  const { nama_supplier, alamat, telepon } = req.body;

  // validasi — REVISI: dulu tidak ada
  if (!nama_supplier || !alamat || !telepon) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }

  db.query(
    "UPDATE suppliers SET nama_supplier=?, alamat=?, telepon=? WHERE id=?",
    [nama_supplier, alamat, telepon, id],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Supplier tidak ditemukan" });
      }

      logActivity(
        req.user.id,
        "UPDATE_SUPPLIER",
        `Mengupdate supplier ID: ${id}`,
      );
      res.json({ message: "Supplier berhasil diupdate" });
    },
  );
};

// DELETE SUPPLIER
exports.deleteSupplier = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM suppliers WHERE id=?", [id], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Supplier tidak ditemukan" });
    }

    logActivity(req.user.id, "DELETE_SUPPLIER", `Menghapus supplier ID: ${id}`);
    res.json({ message: "Supplier berhasil dihapus" });
  });
};
