# Pre-Refactor Audit

## 1. Missing Tenant Isolation (CRITICAL)

- users table has no tenant_id
  → Risk: all users across all organisations are stored together

- accounts table has no tenant_id
  → Risk: financial account data can be accessed across tenants

- transactions table has no tenant_id
  → Risk: transaction data leakage between tenants

→ Impact: A single missing WHERE clause can expose the entire database

---

## 2. Broken Relationship Boundaries

- accounts.user_id references users.id without tenant validation
  → Risk: account from Tenant A could link to user in Tenant B

- transactions.account_id references accounts.id without tenant validation
  → Risk: transaction could be linked across tenants

→ Impact: Cross-tenant data corruption and leaks

---

## 3. Sensitive Data Exposure

Sensitive fields identified:

- accounts.balance
  → Financial data, should not be visible to all roles

- transactions.amount
  → Financial transaction details

- users.email
  → Personally identifiable information (PII)

→ Risk: All sensitive fields are currently exposed without restriction

---

## 4. No Role-Based Access Control (RBAC)

- No role column in users table
- No access rules defined

→ Risk:
- Any user can access all data
- No restriction on sensitive fields

---

## 5. No API-Level Data Filtering

- Database responses likely returned directly
→ Risk:
- Sensitive fields (balance, transactions) exposed in API

---

## 6. No Query-Level Tenant Protection

- No tenant_id column means queries cannot be scoped

→ Risk:
- Queries like SELECT * FROM users return all tenants' data

---

## 7. Missing Indexes

- No indexes on:
  - user_id
  - account_id

→ Risk:
- Poor performance
- Full table scans increase exposure risk

---

## 8. No Data Ownership Constraints

- No enforcement that:
  - account belongs to same tenant as user
  - transaction belongs to same tenant as account

→ Risk:
- Data integrity issues
- Cross-tenant linkage possible