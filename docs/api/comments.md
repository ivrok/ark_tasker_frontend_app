# Comments API

## GET /tasks/{task_id}/comments

Returns all comments for a specific task.

- **Auth:** Required
- **URL Parameters:**
  - `task_id` (integer, required) - The ID of the task

### Success Response
```json
{
  "success": true,
  "payload": [
    {
      "id": 2,
      "task_id": 1,
      "author_id": 1000,
      "message": "test message",
      "created_at": "2025-11-23 05:32:26",
      "updated_at": "2025-11-23 05:33:49"
    },
    {
      "id": 3,
      "task_id": 1,
      "author_id": 1003,
      "message": "Looks good!",
      "created_at": "2025-11-23 06:15:00",
      "updated_at": "2025-11-23 06:15:00"
    }
  ],
  "errors": []
}
```

### Error Response (404)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    "Task not found"
  ]
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    "Unauthorized or forbidden"
  ]
}
```

## POST /tasks/{task_id}/comments

Creates a new comment on a task.

- **Auth:** Required
- **Permissions:** COMMENT_CREATE
- **Validator:** TaskCommentCreateValidatorRules
- **URL Parameters:**
  - `task_id` (integer, required) - The ID of the task

### Request Body
```json
{
  "message": "test message"
}
```

**Field Details:**
- `message` (string, required) - The comment text

### Success Response
```json
{
  "success": true,
  "payload": {
    "id": 3
  },
  "errors": []
}
```

### Error Response (400)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Validation failed",
      "details": {
        "message": ["Message is required"]
      }
    }
  ]
}
```

### Error Response (404)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    "Task not found"
  ]
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    "Unauthorized or forbidden"
  ]
}
```

## PUT /tasks/{task_id}/comments/{id}

Updates an existing comment. Only the comment author can update their own comments.

- **Auth:** Required
- **Permissions:** COMMENT_UPDATE_OWN
- **Validator:** TaskCommentUpdateValidatorRules
- **URL Parameters:**
  - `task_id` (integer, required) - The ID of the task
  - `id` (integer, required) - The ID of the comment to update

### Request Body
```json
{
  "message": "test message 2"
}
```

**Field Details:**
- `message` (string, required) - The updated comment text

### Success Response
```json
{
  "success": true,
  "payload": [],
  "errors": []
}
```

### Error Response (400)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Validation failed",
      "details": {
        "message": ["Message is required"]
      }
    }
  ]
}
```

### Error Response (403 - Not Comment Owner)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    "You can only update your own comments"
  ]
}
```

### Error Response (404)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    "Comment not found"
  ]
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    "Unauthorized or forbidden"
  ]
}
```

## DELETE /tasks/{task_id}/comments/{id}

Deletes a comment. Only the comment author can delete their own comments.

- **Auth:** Required
- **Permissions:** COMMENT_DELETE_OWN
- **Validator:** TaskCommentDeleteValidatorRules
- **URL Parameters:**
  - `task_id` (integer, required) - The ID of the task
  - `id` (integer, required) - The ID of the comment to delete

### Success Response
```json
{
  "success": true,
  "payload": [],
  "errors": []
}
```

### Error Response (403 - Not Comment Owner)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    "You can only delete your own comments"
  ]
}
```

### Error Response (404)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    "Comment not found"
  ]
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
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
