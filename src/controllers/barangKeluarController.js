// controllers/barangKeluarController.js — REVISI
const db = require("../config/database");
const { logActivity } = require("./auditLogController");

// CREATE BARANG KELUAR
exports.createBarangKeluar = (req, res) => {
  const { barang_id, gudang_id, qty } = req.body;

  if (!barang_id || !gudang_id || !qty) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }
  if (isNaN(qty) || qty <= 0) {
    return res
      .status(400)
      .json({ message: "Qty harus berupa angka lebih dari 0" });
  }

  db.query(
    "SELECT * FROM stok_gudang WHERE barang_id = ? AND gudang_id = ?",
    [barang_id, gudang_id],
    (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: "Data stok tidak ditemukan" });
      }

      if (results[0].stok < qty) {
        return res.status(400).json({ message: "Stok tidak mencukupi" });
      }

      db.query(
        "INSERT INTO barang_keluar (barang_id, gudang_id, qty) VALUES (?, ?, ?)",
        [barang_id, gudang_id, qty],
        (err) => {
          if (err) {
            return res
              .status(500)
              .json({
                message: "Terjadi kesalahan server",
                error: err.message,
              });
          }

          db.query(
            "UPDATE stok_gudang SET stok = stok - ? WHERE barang_id = ? AND gudang_id = ?",
            [qty, barang_id, gudang_id],
            (err) => {
              if (err) {
                return res
                  .status(500)
                  .json({
                    message: "Terjadi kesalahan server",
                    error: err.message,
                  });
              }

              logActivity(
                req.user.id,
                "BARANG_KELUAR",
                `Pengeluaran barang: barang_id=${barang_id}, gudang_id=${gudang_id}, qty=${qty}`,
              );

              res
                .status(201)
                .json({
                  message: "Barang keluar berhasil dan stok diperbarui",
                });
            },
          );
        },
      );
    },
  );
};

// READ ALL BARANG KELUAR — dengan search, filter gudang, pagination
exports.getBarangKeluar = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || "";
  const gudang_id = req.query.gudang_id || "";

  let conditions = ["barang.nama_barang LIKE ?"];
  let params = [`%${search}%`];

  if (gudang_id) {
    conditions.push("barang_keluar.gudang_id = ?");
    params.push(gudang_id);
  }

  const whereClause = "WHERE " + conditions.join(" AND ");

  const sqlCount = `
    SELECT COUNT(*) AS total FROM barang_keluar
    LEFT JOIN barang ON barang_keluar.barang_id = barang.id
    ${whereClause}
  `;

  const sql = `
    SELECT
      barang_keluar.*,
      barang.nama_barang,
      gudang.nama_gudang
    FROM barang_keluar
    LEFT JOIN barang ON barang_keluar.barang_id = barang.id
    LEFT JOIN gudang ON barang_keluar.gudang_id = gudang.id
    ${whereClause}
    ORDER BY barang_keluar.id DESC
    LIMIT ? OFFSET ?
  `;

  db.query(sqlCount, params, (err, countResult) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    const total = countResult[0].total;

    db.query(sql, [...params, limit, offset], (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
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
    });
  });
};
