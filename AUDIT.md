# Pre-Refactor Audit

## 1. Missing Tenant Isolation

- users table has no tenant_id
  → Risk: users from different companies can be accessed together

- accounts table has no tenant_id
  → Risk: financial data exposed across tenants

- transactions table has no tenant_id
  → Risk: transaction leaks

---

## 2. Broken Relationships

- Foreign keys do not enforce tenant boundaries
  → Risk: cross-tenant linking possible

---

## 3. Sensitive Data Exposure

Sensitive fields found:

- balance (accounts)
- transaction_amount (transactions)
- email (users)

→ Risk: exposed in API responses

---

## 4. No Role-Based Access Control

- No role column in users table
- No filtering in API

→ Risk: all users see all data

---

## 5. No Query Protection

- Queries likely missing WHERE tenant_id
→ Risk: full database leakage

---

## 6. No Indexes

- No indexes on critical columns

→ Risk: slow + unsafe scans