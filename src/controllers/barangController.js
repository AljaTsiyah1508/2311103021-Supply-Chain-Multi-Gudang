// controllers/barangController.js — REVISI
const db = require("../config/database");
const { logActivity } = require("./auditLogController");

// CREATE BARANG
exports.createBarang = (req, res) => {
  const { nama_barang, harga, stok, supplier_id, kategori_id } = req.body;

  // validasi
  if (!nama_barang || !harga || stok == null || !supplier_id || !kategori_id) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }
  if (isNaN(harga) || harga < 0) {
    return res
      .status(400)
      .json({ message: "Harga harus berupa angka positif" });
  }
  if (isNaN(stok) || stok < 0) {
    return res.status(400).json({ message: "Stok harus berupa angka positif" });
  }

  const sql = `
    INSERT INTO barang (nama_barang, harga, stok, supplier_id, kategori_id)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [nama_barang, harga, stok, supplier_id, kategori_id],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      logActivity(
        req.user.id,
        "CREATE_BARANG",
        `Menambahkan barang: ${nama_barang}`,
      );

      res.status(201).json({ message: "Barang berhasil ditambahkan" });
    },
  );
};

// READ BARANG — dengan pagination, search, filter kategori
exports.getBarang = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || "";
  const kategori_id = req.query.kategori_id || "";

  let conditions = ["barang.nama_barang LIKE ?"];
  let params = [`%${search}%`];

  if (kategori_id) {
    conditions.push("barang.kategori_id = ?");
    params.push(kategori_id);
  }

  const whereClause = "WHERE " + conditions.join(" AND ");

  const sqlCount = `SELECT COUNT(*) AS total FROM barang ${whereClause}`;

  const sql = `
    SELECT
      barang.*,
      suppliers.nama_supplier,
      kategori.nama_kategori
    FROM barang
    LEFT JOIN suppliers ON barang.supplier_id = suppliers.id
    LEFT JOIN kategori ON barang.kategori_id = kategori.id
    ${whereClause}
    ORDER BY barang.id DESC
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

// UPDATE BARANG
exports.updateBarang = (req, res) => {
  const { id } = req.params;
  const { nama_barang, harga, stok, supplier_id, kategori_id } = req.body;

  // validasi — REVISI: dulu tidak ada validasi di update
  if (!nama_barang || !harga || stok == null || !supplier_id || !kategori_id) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }
  if (isNaN(harga) || harga < 0) {
    return res
      .status(400)
      .json({ message: "Harga harus berupa angka positif" });
  }
  if (isNaN(stok) || stok < 0) {
    return res.status(400).json({ message: "Stok harus berupa angka positif" });
  }

  const sql = `
    UPDATE barang
    SET nama_barang=?, harga=?, stok=?, supplier_id=?, kategori_id=?
    WHERE id=?
  `;

  db.query(
    sql,
    [nama_barang, harga, stok, supplier_id, kategori_id, id],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Barang tidak ditemukan" });
      }

      logActivity(req.user.id, "UPDATE_BARANG", `Mengupdate barang ID: ${id}`);

      res.json({ message: "Barang berhasil diupdate" });
    },
  );
};

// DELETE BARANG
exports.deleteBarang = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM barang WHERE id=?", [id], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Barang tidak ditemukan" });
    }

    logActivity(req.user.id, "DELETE_BARANG", `Menghapus barang ID: ${id}`);

    res.json({ message: "Barang berhasil dihapus" });
  });
};
