const express = require('express');
const router = express.Router();
const db = require('../db');

// RBAC filter
function filterUser(user, role, currentUserId) {
  if (role === "Admin") return user;

  if (role === "Manager") {
    return user;
  }

  if (role === "User") {
    if (user.id !== currentUserId) return null;
    return {
      id: user.id,
      name: user.name
    };
  }
}

// GET users (tenant-safe)
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM users WHERE tenant_id = $1',
      [req.user.tenant_id]
    );

    const filtered = rows
      .map(u => filterUser(u, req.user.role, req.user.id))
      .filter(Boolean);

    res.json(filtered);
  } catch {
    res.status(500).json({ error: 'Database error' });
  }
});

// CREATE user
router.post('/', async (req, res) => {
  const { name, email, role } = req.body;

  try {
    const { rows } = await db.query(
      'INSERT INTO users (tenant_id, name, email, role) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.tenant_id, name, email, role || "User"]
    );

    res.status(201).json(rows[0]);
  } catch {
    res.status(500).json({ error: 'User creation failed' });
  }
});

module.exports = router;