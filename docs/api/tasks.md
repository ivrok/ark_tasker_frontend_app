# Tasks API

## GET /tasks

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

## POST /tasks

- **Auth:** Required
- **Permissions:** TASK_CREATE
- **Validator:** ValidatorRules

### Request Body
```json
{
  "project_id": 1,
  "title": "Design landing",
  "priority": "High"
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

## DELETE /tasks/{id}

- **Auth:** Required
- **Permissions:** TASK_DELETE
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

## PUT /tasks/{id}

- **Auth:** Required
- **Permissions:** TASK_UPDATE
- **Validator:** ValidatorRules

### Request Body
```json
{
  "title": "Design landing v2",
  "priority": "Medium"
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

## GET /tasks/{task_id}/comments

- **Auth:** Required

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

## POST /tasks/{task_id}/comments

- **Auth:** Required
- **Permissions:** COMMENT_CREATE
- **Validator:** ValidatorRules

### Request Body
```json
{
  "message": "Looks good!"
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
