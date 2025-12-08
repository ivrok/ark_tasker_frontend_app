# Notifications API

## GET /notifications

- **Auth:** Required
- **Description:** Retrieves all notifications for the authenticated user within their current organisation. Notifications are ordered by read status (unread first), then by creation date (newest first).

### Success Response (200)
```json
{
  "success": true,
  "payload": [
    {
      "id": 1,
      "organisation_id": 1,
      "notifying_user_id": 1003,
      "created_by_user_id": 1002,
      "target": 5,
      "action_type": "create",
      "entity": "projects",
      "message": "New project Website Revamp has been created.",
      "is_read": false,
      "created_at": "2024-01-15 10:30:00",
      "updated_at": "2024-01-15 10:30:00"
    },
    {
      "id": 2,
      "organisation_id": 1,
      "notifying_user_id": 1003,
      "created_by_user_id": 1001,
      "target": 12,
      "action_type": "update",
      "entity": "tasks",
      "message": "Task Design mockups has been updated in project Website Revamp.",
      "is_read": true,
      "created_at": "2024-01-14 14:20:00",
      "updated_at": "2024-01-14 14:20:00"
    },
    {
      "id": 3,
      "organisation_id": 1,
      "notifying_user_id": 1003,
      "created_by_user_id": 1002,
      "target": 8,
      "action_type": "create",
      "entity": "comments",
      "message": "User John Doe added a comment on task Design mockups in project Website Revamp.",
      "is_read": false,
      "created_at": "2024-01-15 09:15:00",
      "updated_at": "2024-01-15 09:15:00"
    }
  ],
  "errors": []
}
```

### Response Fields

- `id` (integer) - Notification ID
- `organisation_id` (integer) - Organisation ID the notification belongs to
- `notifying_user_id` (integer) - User ID who should receive this notification
- `created_by_user_id` (integer) - User ID who triggered the action that created this notification
- `target` (integer) - ID of the target entity (e.g., project ID, task ID, user ID, etc.)
- `action_type` (string) - Action that triggered the notification. Possible values: `create`, `update`, `delete`
- `entity` (string) - Type of entity the notification is about. Possible values: `organisations`, `projects`, `tasks`, `comments`, `users`
- `message` (string) - Human-readable notification message
- `is_read` (boolean) - Whether the notification has been read
- `created_at` (string) - Timestamp when the notification was created
- `updated_at` (string) - Timestamp when the notification was last updated

### Error Response (401)
```json
{
  "success": false,
  "errors": [
    "Unauthorized"
  ]
}
```

## PUT /notifications/{id}/read

- **Auth:** Required
- **Description:** Marks a specific notification as read. Users can only mark their own notifications as read.

### URL Parameters
- `id` (integer, required) - Notification ID

### Success Response (200)
```json
{
  "success": true,
  "payload": {
    "message": "Notification marked as read"
  },
  "errors": []
}
```

### Error Response (401)
```json
{
  "success": false,
  "errors": [
    "Unauthorized"
  ]
}
```

### Error Response (403)
```json
{
  "success": false,
  "errors": [
    "Notification not found"
  ]
}
```
**Note:** This error is returned when the notification exists but does not belong to the authenticated user.

### Error Response (404)
```json
{
  "success": false,
  "errors": [
    "Notification not found"
  ]
}
```

## Notification Types

Notifications are automatically created when certain events occur in the system:

### Organisation Notifications
- **Create:** When a new organisation is created
- **Update:** When an organisation is updated (e.g., name change)
- **Delete:** When an organisation is deleted

### Project Notifications
- **Create:** When a new project is created (notified to all organisation members)
- **Update:** When a project is updated (notified to all project members)
- **Delete:** When a project is deleted (notified to all project members)

### Project Member Notifications
- **Create:** When a user is added to a project (notified to all project members)
- **Update:** When a project member is updated (notified to all project members)
- **Delete:** When a user is removed from a project (notified to all project members)
- **Delete from all projects:** When a user is removed from all projects (notified to all organisation members)

### Task Notifications
- **Create:** When a new task is created (notified to all project members and task assignee)
- **Update:** When a task is updated, including assignee changes (notified to all project members and task assignee)
- **Delete:** When a task is deleted (notified to all project members and task assignee)

### Task Dependency Notifications
- **Create:** When a dependency is added to a task (notified to all project members and task assignee)
- **Update:** When a task dependency is updated (notified to all project members and task assignee)
- **Delete:** When a task dependency is removed (notified to all project members and task assignee)

### Comment Notifications
- **Create:** When a comment is added to a task (notified to all project members, task assignee, except the comment author)
- **Update:** When a comment is updated (notified to all project members, task assignee, except the comment author)
- **Delete:** When a comment is deleted (notified to all project members, task assignee, except the comment author)

### User Notifications
- **Create:** When a new user is created (notified to cloud admins)
- **Update:** When a user is updated (notified to organisation admins)
- **Delete:** When a user is deleted (notified to organisation admins)

### Organisation Member Notifications
- **Create:** When a user is added to an organisation (notified to all organisation members)
- **Update:** When an organisation member's role is updated (notified to all organisation members)
- **Delete:** When a user is removed from an organisation (notified to organisation admins)

