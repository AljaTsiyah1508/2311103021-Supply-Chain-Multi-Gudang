const db = require("../config/database");
const { logActivity } = require("./auditLogController");

// CREATE STOK GUDANG
exports.createStokGudang = (req, res) => {
  const { barang_id, gudang_id, stok } = req.body;

  if (!barang_id || !gudang_id || stok == null) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }
  if (isNaN(stok) || stok < 0) {
    return res.status(400).json({ message: "Stok harus berupa angka positif" });
  }

  const sql = `INSERT INTO stok_gudang (barang_id, gudang_id, stok) VALUES (?, ?, ?)`;

  db.query(sql, [barang_id, gudang_id, stok], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    logActivity(
      req.user.id,
      "CREATE_STOK_GUDANG",
      `Menambahkan stok gudang: barang_id=${barang_id}, gudang_id=${gudang_id}, stok=${stok}`,
    );

    res.status(201).json({ message: "Stok gudang berhasil ditambahkan" });
  });
};

// READ ALL STOK GUDANG
exports.getStokGudang = (req, res) => {
  const sql = `
    SELECT
      stok_gudang.*,
      barang.nama_barang,
      gudang.nama_gudang
    FROM stok_gudang
    LEFT JOIN barang ON stok_gudang.barang_id = barang.id
    LEFT JOIN gudang ON stok_gudang.gudang_id = gudang.id
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    res.json(results);
  });
};

// UPDATE STOK GUDANG
exports.updateStokGudang = (req, res) => {
  const { id } = req.params;
  const { barang_id, gudang_id, stok } = req.body;

  if (!barang_id || !gudang_id || stok == null) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }
  if (isNaN(stok) || stok < 0) {
    return res.status(400).json({ message: "Stok harus berupa angka positif" });
  }

  const sql = `UPDATE stok_gudang SET barang_id=?, gudang_id=?, stok=? WHERE id=?`;

  db.query(sql, [barang_id, gudang_id, stok, id], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Stok gudang tidak ditemukan" });
    }

    logActivity(
      req.user.id,
      "UPDATE_STOK_GUDANG",
      `Mengupdate stok gudang ID: ${id}`,
    );

    res.json({ message: "Stok gudang berhasil diupdate" });
  });
};

// DELETE STOK GUDANG
exports.deleteStokGudang = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM stok_gudang WHERE id=?", [id], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Stok gudang tidak ditemukan" });
    }

    logActivity(
      req.user.id,
      "DELETE_STOK_GUDANG",
      `Menghapus stok gudang ID: ${id}`,
    );

    res.json({ message: "Stok gudang berhasil dihapus" });
  });
};
