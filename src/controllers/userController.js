const db = require("../config/database");

// GET PROFILE (semua user yang login)
exports.getProfile = (req, res) => {
  db.query(
    "SELECT id, name, email, role FROM users WHERE id = ?",
    [req.user.id],
    (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      if (results.length === 0) {
        return res.status(404).json({ message: "User tidak ditemukan" });
      }

      res.json({ data: results[0] });
    },
  );
};

// GET ALL USERS (admin only)
exports.getAllUsers = (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search || "";
  const keyword = `%${search}%`;

  db.query(
    "SELECT COUNT(*) AS total FROM users WHERE name LIKE ? OR email LIKE ?",
    [keyword, keyword],
    (err, countResult) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      const total = countResult[0].total;

      db.query(
        "SELECT id, name, email, role FROM users WHERE name LIKE ? OR email LIKE ? ORDER BY id DESC LIMIT ? OFFSET ?",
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

// UPDATE ROLE USER (admin only)
exports.updateUserRole = (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  const validRoles = ["admin", "gudang", "purchasing", "manajer"];

  if (!role) {
    return res.status(400).json({ message: "Role wajib diisi" });
  }
  if (!validRoles.includes(role)) {
    return res
      .status(400)
      .json({ message: `Role tidak valid. Pilihan: ${validRoles.join(", ")}` });
  }

  db.query(
    "UPDATE users SET role = ? WHERE id = ?",
    [role, id],
    (err, result) => {
      if (err) {
        return res
          .status(500)
          .json({ message: "Terjadi kesalahan server", error: err.message });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "User tidak ditemukan" });
      }

      res.json({ message: "Role user berhasil diupdate" });
    },
  );
};

// DELETE USER (admin only)
exports.deleteUser = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM users WHERE id = ?", [id], (err, result) => {
    if (err) {
      return res
        .status(500)
        .json({ message: "Terjadi kesalahan server", error: err.message });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json({ message: "User berhasil dihapus" });
  });
};
