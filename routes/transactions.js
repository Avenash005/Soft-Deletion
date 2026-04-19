const express = require('express');
const router = express.Router();
const db = require('../db');

function filterTx(tx, role) {
  if (role === "Admin") return tx;

  if (role === "Manager") {
    return {
      id: tx.id,
      type: tx.type,
      description: tx.description
    };
  }

  if (role === "User") {
    return {
      id: tx.id,
      type: tx.type
    };
  }
}

// GET transactions
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM transactions WHERE tenant_id = $1',
      [req.user.tenant_id]
    );

    const filtered = rows
      .map(t => filterTx(t, req.user.role))
      .filter(Boolean);

    res.json(filtered);
  } catch {
    res.status(500).json({ error: 'Database error' });
  }
});

// CREATE transaction
router.post('/', async (req, res) => {
  const { account_id, amount, type, description } = req.body;

  try {
    const { rows } = await db.query(
      'INSERT INTO transactions (tenant_id, account_id, amount, type, description) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [req.user.tenant_id, account_id, amount, type, description]
    );

    res.status(201).json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Transaction creation failed' });
  }
});

module.exports = router;