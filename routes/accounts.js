const express = require('express');
const router = express.Router();
const db = require('../db');

function filterAccount(account, role, userId) {
  if (role === "Admin") return account;

  if (role === "Manager") {
    const { balance, ...safe } = account;
    return safe;
  }

  if (role === "User") {
    if (account.user_id !== userId) return null;
    return {
      id: account.id,
      account_type: account.account_type
    };
  }
}

// GET accounts
router.get('/', async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM accounts WHERE tenant_id = $1',
      [req.user.tenant_id]
    );

    const filtered = rows
      .map(a => filterAccount(a, req.user.role, req.user.id))
      .filter(Boolean);

    res.json(filtered);
  } catch {
    res.status(500).json({ error: 'Database error' });
  }
});

// CREATE account
router.post('/', async (req, res) => {
  const { user_id, account_type, balance } = req.body;

  try {
    const { rows } = await db.query(
      'INSERT INTO accounts (tenant_id, user_id, account_type, balance) VALUES ($1, $2, $3, $4) RETURNING *',
      [req.user.tenant_id, user_id, account_type, balance]
    );

    res.status(201).json(rows[0]);
  } catch {
    res.status(500).json({ error: 'Account creation failed' });
  }
});

module.exports = router;