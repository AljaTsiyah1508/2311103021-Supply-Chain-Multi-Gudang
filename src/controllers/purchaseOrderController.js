// controllers/purchaseOrderController.js — REVISI
const db = require("../config/database");
const { logActivity } = require("./auditLogController");

// CREATE PURCHASE ORDER
exports.createPurchaseOrder = (req, res) => {
  const { supplier_id, barang_id, qty } = req.body;

  if (!supplier_id || !barang_id || !qty) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }
  if (isNaN(qty) || qty <= 0) {
    return res
      .status(400)
      .json({ message: "Qty harus berupa angka lebih dari 0" });
  }

  db.query(
    "INSERT INTO purchase_order (supplier_id, barang_id, qty) VALUES (?, ?, ?)",
    [supplier_id, barang_id, qty],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      logActivity(
        req.user.id,
        "CREATE_PURCHASE_ORDER",
        `Membuat PO: supplier_id=${supplier_id}, barang_id=${barang_id}, qty=${qty}`,
      );

      res.status(201).json({ message: "Purchase Order berhasil dibuat" });
    },
  );
};

// READ ALL PURCHASE ORDER — dengan search, filter status, pagination
exports.getPurchaseOrder = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || "";
  const status = req.query.status || ""; // pending | approved | received

  let conditions = [
    "(suppliers.nama_supplier LIKE ? OR barang.nama_barang LIKE ?)",
  ];
  let params = [`%${search}%`, `%${search}%`];

  if (status) {
    conditions.push("purchase_order.status = ?");
    params.push(status);
  }

  const whereClause = "WHERE " + conditions.join(" AND ");

  const sqlCount = `
    SELECT COUNT(*) AS total
    FROM purchase_order
    LEFT JOIN suppliers ON purchase_order.supplier_id = suppliers.id
    LEFT JOIN barang ON purchase_order.barang_id = barang.id
    ${whereClause}
  `;

  const sql = `
    SELECT
      purchase_order.*,
      suppliers.nama_supplier,
      barang.nama_barang
    FROM purchase_order
    LEFT JOIN suppliers ON purchase_order.supplier_id = suppliers.id
    LEFT JOIN barang ON purchase_order.barang_id = barang.id
    ${whereClause}
    ORDER BY purchase_order.id DESC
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

// UPDATE STATUS PURCHASE ORDER
exports.updateStatusPurchaseOrder = (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  // validasi — REVISI: dulu tidak ada
  const validStatus = ["pending", "approved", "received", "cancelled"];
  if (!status) {
    return res.status(400).json({ message: "Status wajib diisi" });
  }
  if (!validStatus.includes(status)) {
    return res
      .status(400)
      .json({
        message: `Status tidak valid. Pilihan: ${validStatus.join(", ")}`,
      });
  }

  db.query(
    "UPDATE purchase_order SET status=? WHERE id=?",
    [status, id],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      if (result.affectedRows === 0) {
        return res
          .status(404)
          .json({ message: "Purchase Order tidak ditemukan" });
      }

      logActivity(
        req.user.id,
        "UPDATE_STATUS_PO",
        `Update status PO ID: ${id} menjadi ${status}`,
      );

      res.json({ message: "Status Purchase Order berhasil diupdate" });
    },
  );
};
