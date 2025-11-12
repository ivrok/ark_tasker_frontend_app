# Projects API

## GET /projects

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

## POST /projects

- **Auth:** Required
- **Permissions:** PROJECT_CREATE
- **Validator:** ValidatorRules

### Request Body
```json
{
  "organisation_id": 1,
  "title": "Website Revamp"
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

## DELETE /projects/{id}

- **Auth:** Required
- **Permissions:** PROJECT_DELETE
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

## PUT /projects/{id}

- **Auth:** Required
- **Permissions:** PROJECT_UPDATE
- **Validator:** ValidatorRules

### Request Body
```json
{
  "title": "Website Revamp v2"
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

## POST /projects/{id}/members

- **Auth:** Required
- **Permissions:** PROJECT_MEMBER_MANAGE
- **Validator:** ValidatorRules

### Request Body
```json
{
  "organisation_id": 1,
  "title": "Website Revamp"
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

## PUT /projects/{id}/members

- **Auth:** Required
- **Permissions:** PROJECT_MEMBER_MANAGE
- **Validator:** ValidatorRules

### Request Body
```json
{
  "title": "Website Revamp v2"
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

## DELETE /projects/{project_id}/members/{user_id}

- **Auth:** Required
- **Permissions:** PROJECT_MEMBER_MANAGE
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
