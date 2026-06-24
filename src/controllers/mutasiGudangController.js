const db = require("../config/database");
const { logActivity } = require("./auditLogController");

// CREATE MUTASI GUDANG
exports.createMutasiGudang = (req, res) => {
  const { barang_id, gudang_asal_id, gudang_tujuan_id, qty } = req.body;

  if (!barang_id || !gudang_asal_id || !gudang_tujuan_id || !qty) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }
  if (isNaN(qty) || qty <= 0) {
    return res
      .status(400)
      .json({ message: "Qty harus berupa angka lebih dari 0" });
  }

  const sqlCekStok = `SELECT * FROM stok_gudang WHERE barang_id = ? AND gudang_id = ?`;

  db.query(sqlCekStok, [barang_id, gudang_asal_id], (err, results) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    if (results.length === 0) {
      return res
        .status(404)
        .json({ message: "Stok gudang asal tidak ditemukan" });
    }

    if (results[0].stok < qty) {
      return res
        .status(400)
        .json({ message: "Stok gudang asal tidak mencukupi" });
    }

    const sqlMutasi = `
      INSERT INTO mutasi_gudang (barang_id, gudang_asal_id, gudang_tujuan_id, qty)
      VALUES (?, ?, ?, ?)
    `;

    db.query(
      sqlMutasi,
      [barang_id, gudang_asal_id, gudang_tujuan_id, qty],
      (err) => {
        if (err) {
          return res
            .status(500)
            .json({ message: "Terjadi kesalahan server", error: err.message });
        }

        db.query(
          "UPDATE stok_gudang SET stok = stok - ? WHERE barang_id = ? AND gudang_id = ?",
          [qty, barang_id, gudang_asal_id],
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
              "UPDATE stok_gudang SET stok = stok + ? WHERE barang_id = ? AND gudang_id = ?",
              [qty, barang_id, gudang_tujuan_id],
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
                  "MUTASI_GUDANG",
                  `Mutasi barang: barang_id=${barang_id}, dari gudang_id=${gudang_asal_id} ke gudang_id=${gudang_tujuan_id}, qty=${qty}`,
                );

                res.status(201).json({ message: "Mutasi gudang berhasil" });
              },
            );
          },
        );
      },
    );
  });
};

// READ ALL MUTASI
exports.getMutasiGudang = (req, res) => {
  const sql = `
    SELECT
      mutasi_gudang.*,
      barang.nama_barang,
      ga.nama_gudang AS gudang_asal,
      gt.nama_gudang AS gudang_tujuan
    FROM mutasi_gudang
    LEFT JOIN barang ON mutasi_gudang.barang_id = barang.id
    LEFT JOIN gudang ga ON mutasi_gudang.gudang_asal_id = ga.id
    LEFT JOIN gudang gt ON mutasi_gudang.gudang_tujuan_id = gt.id
    ORDER BY mutasi_gudang.id DESC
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
