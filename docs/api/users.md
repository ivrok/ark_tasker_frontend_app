# Users API

## GET /users

- **Auth:** Required

### Success Response
```json
{
  "success": true,
  "payload": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    {
      "id": 2,
      "name": "Jane Smith",
      "email": "jane@example.com"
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

## GET /users/me

- **Auth:** Required

### Description
Returns the currently authenticated user's information.

### Success Response
```json
{
  "success": true,
  "payload": {
    "id": 1003,
    "name": "Smith (Member)",
    "email": "member@example.com"
  },
  "errors": []
}
```

### Error Response (401)
```json
{
  "success": false,
  "errors": [
    "User not authenticated"
  ]
}
```

## PUT /users/me

- **Auth:** Required
- **Validator:** UserUpdateCurrentValidatorRules

### Description
Updates the currently authenticated user's profile information.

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
    "id": 1,
    "name": "John Q. Public",
    "email": "jqpublic@example.com"
  }
}
```

### Error Response (400)
```json
{
  "success": false,
  "errors": [
    "The email must be a valid email address."
  ]
}
```

### Error Response (401)
```json
{
  "success": false,
  "errors": [
    "User not authenticated"
  ]
}
```

### Error Response (403)
```json
{
  "success": false,
  "errors": [
    "You cannot update a fake user."
  ]
}
```

### Error Response (404)
```json
{
  "success": false,
  "errors": [
    "User not found"
  ]
}
```

## POST /users

- **Auth:** Required
- **Permissions:** USER_CREATE
- **Validator:** UserCreateValidatorRules

### Request Body
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "organisation_id": 1,
  "role": "member"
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

## PUT /users/{id}

- **Auth:** Required
- **Permissions:** USER_UPDATE
- **Validator:** UserUpdateValidatorRules

### URL Parameters
- `id` (integer, required) - User ID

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

### Error Response (404)
```json
{
  "success": false,
  "errors": [
    "User not found"
  ]
}
```

## DELETE /users/{id}

- **Auth:** Required
- **Permissions:** USER_DELETE
- **Validator:** UserDeleteValidatorRules

### URL Parameters
- `id` (integer, required) - User ID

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