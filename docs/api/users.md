# Users API

## GET /users

- **Auth:** Required

### Success Response
```json
{
  "success": true,
  "payload": [
    {
      "id": 1
    },
    {
      "id": 2
    }
  ],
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

## POST /users

- **Auth:** Required
- **Permissions:** USER_CREATE
- **Validator:** ValidatorRules

### Request Body
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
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

## DELETE /users/{id}

- **Auth:** Required
- **Permissions:** USER_DELETE
- **Validator:** ValidatorRules

### Request Body
```json
{}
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

## PUT /users/{id}

- **Auth:** Required
- **Permissions:** USER_UPDATE
- **Validator:** ValidatorRules

### Request Body
```json
{
  "name": "John Q. Public",
  "email": "jqpublic@example.com"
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
