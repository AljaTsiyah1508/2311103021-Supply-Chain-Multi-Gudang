const db = require("../config/database");

// GET RIWAYAT PERGERAKAN STOK
exports.getRiwayat = (req, res) => {

  const sql = `

    SELECT
      'Barang Masuk' AS jenis,
      barang.nama_barang,
      gudang.nama_gudang,
      barang_masuk.qty,
      DATE_FORMAT(barang_masuk.tanggal, '%d-%m-%Y %H:%i:%s') AS tanggal
    FROM barang_masuk
    LEFT JOIN barang
      ON barang_masuk.barang_id = barang.id
    LEFT JOIN gudang
      ON barang_masuk.gudang_id = gudang.id

    UNION

    SELECT
      'Barang Keluar' AS jenis,
      barang.nama_barang,
      gudang.nama_gudang,
      barang_keluar.qty,
      DATE_FORMAT(barang_keluar.tanggal, '%d-%m-%Y %H:%i:%s') AS tanggal
    FROM barang_keluar
    LEFT JOIN barang
      ON barang_keluar.barang_id = barang.id
    LEFT JOIN gudang
      ON barang_keluar.gudang_id = gudang.id

    UNION

    SELECT
      'Mutasi Gudang' AS jenis,
      barang.nama_barang,
      gudang.nama_gudang,
      mutasi_gudang.qty,
      DATE_FORMAT(mutasi_gudang.tanggal, '%d-%m-%Y %H:%i:%s') AS tanggal
    FROM mutasi_gudang
    LEFT JOIN barang
      ON mutasi_gudang.barang_id = barang.id
    LEFT JOIN gudang
      ON mutasi_gudang.gudang_asal_id = gudang.id

    ORDER BY tanggal DESC
  `;

  db.query(sql, (err, results) => {

    if (err) {
      return res.status(500).json(err);
    }

    res.json(results);
  });
};