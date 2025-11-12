# Auth API

## POST /auth/login

- **Auth:** Not required
- **Validator:** ValidatorRules

### Request Body
```json
{
  "email": "user@example.com",
  "password": "secret"
}
```
### Success Response
```json
{
  "success": true,
  "payload": {
    "id": 123
  },
  "errors": []
}
```
### Error Response (400)
```json
{
  "success": false,
  "errors": [
    "Validation failed"
  ]
}
```

## POST /auth/select-organisation

- **Auth:** Required
- **Validator:** ValidatorRules

### Request Body
```json
{
  "organisation_id": 1
}
```
### Success Response
```json
{
  "success": true,
  "payload": {
    "id": 123
  },
  "errors": []
}
```
### Error Response (400)
```json
{
  "success": false,
  "errors": [
    "Validation failed"
  ]
}
```
### Error Response (401/403)
```json
{
  "success": false,
  "errors": [
    "Unauthorized or forbidden"
  ]
}
```
