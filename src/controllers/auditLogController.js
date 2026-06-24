const db = require("../config/database");

// Helper: Catat aktivitas (dipanggil dari controller lain)
exports.logActivity = (user_id, aksi, keterangan) => {
  const sql = `
    INSERT INTO audit_log (user_id, aksi, keterangan, created_at) 
    VALUES (?, ?, ?, NOW())
  `;

  db.query(sql, [user_id, aksi, keterangan], (err) => {
    if (err) {
      console.error("❌ Audit log error:", err.message);
    }
  });
};

// GET AUDIT LOG — Hanya Admin
exports.getAuditLog = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || "";

  const sql = `
    SELECT 
      audit_log.*,
      users.name AS nama_user,
      users.role
    FROM audit_log
    LEFT JOIN users ON audit_log.user_id = users.id
    WHERE 
      audit_log.aksi LIKE ? 
      OR audit_log.keterangan LIKE ? 
      OR users.name LIKE ?
    ORDER BY audit_log.created_at DESC
    LIMIT ? OFFSET ?
  `;

  const sqlCount = `
    SELECT COUNT(*) AS total
    FROM audit_log
    LEFT JOIN users ON audit_log.user_id = users.id
    WHERE 
      audit_log.aksi LIKE ? 
      OR audit_log.keterangan LIKE ? 
      OR users.name LIKE ?
  `;

  const keyword = `%${search}%`;

  db.query(sqlCount, [keyword, keyword, keyword], (err, countResult) => {
    if (err) {
      return res.status(500).json({
        message: "Terjadi kesalahan server",
        error: err.message,
      });
    }

    const total = countResult[0].total;

    db.query(
      sql,
      [keyword, keyword, keyword, limit, offset],
      (err, results) => {
        if (err) {
          return res.status(500).json({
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
  });
};
