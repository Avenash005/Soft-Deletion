# Security Design

## Tenant Isolation
All queries include tenant_id filtering

## RBAC
Admin → full access  
Manager → no financial data  
User → own data only  

## Sensitive Fields
- balance
- amount
- email

## Protection
- No raw DB responses returned
- All responses filtered