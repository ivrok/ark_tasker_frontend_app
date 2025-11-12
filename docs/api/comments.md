# Comments API

## DELETE /comments/{id}

- **Auth:** Required
- **Permissions:** COMMENT_DELETE_OWN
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

## PUT /comments/{id}

- **Auth:** Required
- **Permissions:** COMMENT_UPDATE_OWN
- **Validator:** ValidatorRules

### Request Body
```json
{
  "message": "Updated comment"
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
