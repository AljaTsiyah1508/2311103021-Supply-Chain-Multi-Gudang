// controllers/gudangController.js — REVISI
const db = require("../config/database");
const { logActivity } = require("./auditLogController");

// CREATE GUDANG
exports.createGudang = (req, res) => {
  const { nama_gudang, lokasi } = req.body;

  if (!nama_gudang || !lokasi) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }

  db.query(
    "INSERT INTO gudang (nama_gudang, lokasi) VALUES (?, ?)",
    [nama_gudang, lokasi],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      logActivity(
        req.user.id,
        "CREATE_GUDANG",
        `Menambahkan gudang: ${nama_gudang}`,
      );
      res.status(201).json({ message: "Gudang berhasil ditambahkan" });
    },
  );
};

// READ ALL GUDANG — dengan search & pagination
exports.getGudang = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || "";
  const keyword = `%${search}%`;

  db.query(
    "SELECT COUNT(*) AS total FROM gudang WHERE nama_gudang LIKE ?",
    [keyword],
    (err, countResult) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      const total = countResult[0].total;

      db.query(
        "SELECT * FROM gudang WHERE nama_gudang LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?",
        [keyword, limit, offset],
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

// UPDATE GUDANG
exports.updateGudang = (req, res) => {
  const { id } = req.params;
  const { nama_gudang, lokasi } = req.body;

  // validasi — REVISI: dulu tidak ada
  if (!nama_gudang || !lokasi) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }

  db.query(
    "UPDATE gudang SET nama_gudang=?, lokasi=? WHERE id=?",
    [nama_gudang, lokasi, id],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Gudang tidak ditemukan" });
      }

      logActivity(req.user.id, "UPDATE_GUDANG", `Mengupdate gudang ID: ${id}`);
      res.json({ message: "Gudang berhasil diupdate" });
    },
  );
};

// DELETE GUDANG
exports.deleteGudang = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM gudang WHERE id=?", [id], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Gudang tidak ditemukan" });
    }

    logActivity(req.user.id, "DELETE_GUDANG", `Menghapus gudang ID: ${id}`);
    res.json({ message: "Gudang berhasil dihapus" });
  });
};
