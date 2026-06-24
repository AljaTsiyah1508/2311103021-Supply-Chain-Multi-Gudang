// controllers/barangMasukController.js — REVISI
const db = require("../config/database");
const { logActivity } = require("./auditLogController");

// CREATE BARANG MASUK
exports.createBarangMasuk = (req, res) => {
  const { po_id, barang_id, gudang_id, qty } = req.body;

  if (!po_id || !barang_id || !gudang_id || !qty) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }
  if (isNaN(qty) || qty <= 0) {
    return res
      .status(400)
      .json({ message: "Qty harus berupa angka lebih dari 0" });
  }

  const sqlMasuk = `
    INSERT INTO barang_masuk (po_id, barang_id, gudang_id, qty)
    VALUES (?, ?, ?, ?)
  `;

  db.query(sqlMasuk, [po_id, barang_id, gudang_id, qty], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    const sqlUpdateStok = `
      UPDATE stok_gudang
      SET stok = stok + ?
      WHERE barang_id = ? AND gudang_id = ?
    `;

    db.query(sqlUpdateStok, [qty, barang_id, gudang_id], (err) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      const sqlUpdatePO =
        "UPDATE purchase_order SET status = 'received' WHERE id = ?";

      db.query(sqlUpdatePO, [po_id], (err) => {
        if (err) {
          return res
            .status(500)
            .json({ message: "Terjadi kesalahan server", error: err.message });
        }

        logActivity(
          req.user.id,
          "BARANG_MASUK",
          `Penerimaan barang: barang_id=${barang_id}, gudang_id=${gudang_id}, qty=${qty}, po_id=${po_id}`,
        );

        res
          .status(201)
          .json({ message: "Penerimaan barang berhasil dan stok diperbarui" });
      });
    });
  });
};

// READ ALL BARANG MASUK — dengan search, filter gudang, pagination
exports.getBarangMasuk = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || "";
  const gudang_id = req.query.gudang_id || "";

  let conditions = ["barang.nama_barang LIKE ?"];
  let params = [`%${search}%`];

  if (gudang_id) {
    conditions.push("barang_masuk.gudang_id = ?");
    params.push(gudang_id);
  }

  const whereClause = "WHERE " + conditions.join(" AND ");

  const sqlCount = `
    SELECT COUNT(*) AS total FROM barang_masuk
    LEFT JOIN barang ON barang_masuk.barang_id = barang.id
    ${whereClause}
  `;

  const sql = `
    SELECT
      barang_masuk.*,
      barang.nama_barang,
      gudang.nama_gudang,
      purchase_order.status
    FROM barang_masuk
    LEFT JOIN barang ON barang_masuk.barang_id = barang.id
    LEFT JOIN gudang ON barang_masuk.gudang_id = gudang.id
    LEFT JOIN purchase_order ON barang_masuk.po_id = purchase_order.id
    ${whereClause}
    ORDER BY barang_masuk.id DESC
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
