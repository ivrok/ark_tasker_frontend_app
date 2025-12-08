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
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjEwMDAsImVtYWlsIjoiY2xvdWRfYWRtaW5AZXhhbXBsZS5jb20iLCJvcmdfaWQiOm51bGwsInJvbGUiOm51bGwsImlhdCI6MTc2MzA5MTE4NSwiZXhwIjoxNzYzNjk1OTg1fQ.oz0Qus-pgjubcfdf0HSNPo6cpuYBRgxwvx1np7wBy8U",
    "organisations": [
      {
        "org_id": 1,
        "org_name": "Acme Agency",
        "role": "cloud_admin"
      }
    ]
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
  "org_id": 1
}
```
### Success Response
```json
{
  "success": true,
  "payload": {
    "token": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOjEwMDAsImVtYWlsIjoiY2xvdWRfYWRtaW5AZXhhbXBsZS5jb20iLCJvcmdfaWQiOm51bGwsInJvbGUiOm51bGwsImlhdCI6MTc2MzA5MTE4NSwiZXhwIjoxNzYzNjk1OTg1fQ.oz0Qus-pgjubcfdf0HSNPo6cpuYBRgxwvx1np7wBy8U"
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
