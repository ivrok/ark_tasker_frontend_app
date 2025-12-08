# Tasks API

## GET /tasks

Returns all tasks in the current organization where the authenticated user is either the assignee or the project manager.

- **Auth:** Required
- **Organization Scope:** Uses current organization from JWT token

### Success Response
```json
{
  "success": true,
  "payload": [
    {
      "id": 1,
      "project_id": 1,
      "title": "Setup development environment",
      "description": "Install necessary tools and configure local environment",
      "priority": "high",
      "status": "done",
      "assignee_id": 1003,
      "due_date": "2025-11-26",
      "created_at": "2025-11-23 23:19:11",
      "updated_at": "2025-11-24 00:50:51",
      "parents": [],
      "children": [],
      "parent_count": 0,
      "children_count": 0,
      "assignee": null
    },
    {
      "id": 3,
      "project_id": 1,
      "title": "Create login UI components",
      "description": "Design and implement login form with validation",
      "priority": "medium",
      "status": "in_progress",
      "assignee_id": 1003,
      "due_date": "2025-11-30",
      "created_at": "2025-11-23 23:19:11",
      "updated_at": "2025-11-24 00:50:51",
      "parents": [
        2
      ],
      "children": [],
      "parent_count": 1,
      "children_count": 0,
      "assignee": null
    }
  ],
  "errors": []
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Unauthorized or forbidden"
    }
  ]
}
```

## GET /tasks/by_project/{project_id}

Returns all tasks for a specific project where the authenticated user is either the assignee or the project manager.

- **Auth:** Required
- **URL Parameters:** 
  - `project_id` (integer, required) - The ID of the project

### Success Response
```json
{
  "success": true,
  "payload": [
    {
      "id": 1,
      "project_id": 1,
      "title": "Setup development environment",
      "description": "Install necessary tools and configure local environment",
      "priority": "high",
      "status": "done",
      "assignee_id": 1003,
      "due_date": "2025-11-26",
      "created_at": "2025-11-23 23:19:11",
      "updated_at": "2025-11-24 00:55:44",
      "parents": [],
      "children": [],
      "parent_count": 0,
      "children_count": 0,
      "assignee": null
    }
  ],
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
        "project_id": ["Project ID is required"]
      }
    }
  ]
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Unauthorized or forbidden"
    }
  ]
}
```

## GET /tasks/{id}

Returns a single task by its ID.

- **Auth:** Required
- **URL Parameters:**
  - `id` (integer, required) - The ID of the task

### Success Response
```json
{
  "success": true,
  "payload": {
    "id": 1,
    "project_id": 1,
    "title": "Setup development environment",
    "description": "Install necessary tools and configure local environment",
    "priority": "high",
    "status": "done",
    "assignee_id": 1003,
    "due_date": "2025-11-26",
    "created_at": "2025-11-23 23:19:11",
    "updated_at": "2025-11-24 00:55:11",
    "parents": [],
    "children": [],
    "assignee": null
  },
  "errors": []
}
```

### Error Response (404)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Task not found"
    }
  ]
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Unauthorized or forbidden"
    }
  ]
}
```

## POST /tasks

Creates a new task in a project.

- **Auth:** Required
- **Permissions:** TASK_CREATE (Admin or Project Manager of the project)
- **Validator:** TaskCreateValidatorRules

**Note:** Only users with `admin` role or users who are the project manager (`project.manager_id`) can create tasks.

### Request Body
```json
{
  "project_id": 1,
  "title": "Design landing page",
  "description": "Create mockups and wireframes for the landing page",
  "priority": "high",
  "status": "todo",
  "assignee_id": 1003,
  "due_date": "2025-12-15"
}
```

**Field Details:**
- `project_id` (integer, required) - The ID of the project
- `title` (string, required) - Task title (max 255 characters)
- `description` (string, optional) - Detailed task description
- `priority` (string, optional) - Task priority: "low", "medium", "high", "critical" (default: "medium")
- `status` (string, optional) - Task status: "backlog", "todo", "in_progress", "review", "done", "blocked" (default: "todo")
- `assignee_id` (integer, optional) - User ID of the assignee
- `due_date` (date, optional) - Due date in YYYY-MM-DD format

### Success Response
```json
{
  "success": true,
  "payload": {
    "id": 2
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
        "title": ["Title is required"],
        "project_id": ["Project ID is required"]
      }
    }
  ]
}
```

### Error Response (403 - Insufficient Permissions)
```json
{
  "success": false,
  "payload": null,
  "errors": {
    "permission": "Missing task_create"
  }
}
```

## PUT /tasks/{id}

Updates an existing task.

- **Auth:** Required
- **Permissions:** TASK_UPDATE (Admin or Project Manager of the project)
- **Validator:** TaskUpdateValidatorRules
- **URL Parameters:**
  - `id` (integer, required) - The ID of the task to update

**Note:** Only users with `admin` role or users who are the project manager (`project.manager_id`) can update tasks.

### Request Body
```json
{
  "title": "Design landing page v2",
  "description": "Updated requirements for landing page",
  "priority": "medium",
  "status": "in_progress",
  "assignee_id": 1004,
  "due_date": "2025-12-20"
}
```

**Field Details:**
- `title` (string, optional) - Task title (max 255 characters)
- `description` (string, optional) - Detailed task description
- `priority` (string, optional) - Task priority: "low", "medium", "high", "critical"
- `status` (string, optional) - Task status: "backlog", "todo", "in_progress", "review", "done", "blocked"
- `assignee_id` (integer, optional) - User ID of the assignee
- `due_date` (date, optional) - Due date in YYYY-MM-DD format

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
        "priority": ["Invalid priority value"]
      }
    }
  ]
}
```

### Error Response (403 - Insufficient Permissions)
```json
{
  "success": false,
  "payload": null,
  "errors": {
    "permission": "Missing task_update"
  }
}
```

### Error Response (404)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Task not found"
    }
  ]
}
```

## PUT /tasks/{id}/status

Updates only the status of a task. This endpoint allows assignees to update the status of their assigned tasks.

- **Auth:** Required
- **Permissions:** TASK_UPDATE_STATUS (Admin, Project Manager, or Task Assignee)
- **Validator:** TaskUpdateStatusValidatorRules
- **URL Parameters:**
  - `id` (integer, required) - The ID of the task to update

**Note:** Assignees can update the status of their own tasks. Project managers and admins can update any task status in their projects.

### Request Body
```json
{
  "status": "in_progress"
}
```

**Field Details:**
- `status` (string, required) - Task status: "backlog", "todo", "in_progress", "review", "done", "blocked"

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
        "status": ["Status is required", "Invalid status value"]
      }
    }
  ]
}
```

### Error Response (403 - Insufficient Permissions)
```json
{
  "success": false,
  "payload": null,
  "errors": {
    "permission": "Missing task_update_status"
  }
}
```

### Error Response (404)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Task not found"
    }
  ]
}
```

## POST /tasks/{id}/dependencies

Adds a parent task dependency to a task. This creates a relationship where the task with `{id}` depends on (is blocked by) the parent task.

- **Auth:** Required
- **Permissions:** TASK_UPDATE (Admin or Project Manager of the project)
- **Validator:** TaskDependencyCreateValidatorRules

## DELETE /tasks/{id}

Deletes a task.

- **Auth:** Required
- **Permissions:** TASK_DELETE (Admin or Project Manager of the project)
- **Validator:** TaskDeleteValidatorRules
- **URL Parameters:**
  - `id` (integer, required) - The ID of the task to delete

**Note:** Only users with `admin` role or users who are the project manager (`project.manager_id`) can delete tasks.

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
        "id": ["Invalid task ID"]
      }
    }
  ]
}
```

### Error Response (403 - Insufficient Permissions)
```json
{
  "success": false,
  "payload": null,
  "errors": {
    "permission": "Missing task_delete"
  }
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Unauthorized or forbidden"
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
    {
      "message": "Task not found"
    }
  ]
}
```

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
      "id": 1,
      "task_id": 123,
      "author_id": 1003,
      "message": "Looks good! Ready for review.",
      "created_at": "2025-11-23 16:20:00"
    },
    {
      "id": 2,
      "task_id": 123,
      "author_id": 1004,
      "message": "Please update the color scheme.",
      "created_at": "2025-11-23 17:45:00"
    }
  ],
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
        "task_id": ["Invalid task ID"]
      }
    }
  ]
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Unauthorized or forbidden"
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
    {
      "message": "Task not found"
    }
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
  "message": "Looks good! Ready for review."
}
```

**Field Details:**
- `message` (string, required) - The comment text

### Success Response
```json
{
  "success": true,
  "payload": {
    "id": 456,
    "task_id": 123,
    "author_id": 1003,
    "message": "Looks good! Ready for",
    "created_at": "2025-11-23 18:15:00"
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

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Unauthorized or forbidden"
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
    {
      "message": "Task not found"
    }
  ]
}
```

## GET /tasks/{task_id}/activity

Returns all activity logs for a specific task, showing the history of changes made to the task.

- **Auth:** Required
- **Project Scope:** Required
- **URL Parameters:**
  - `task_id` (integer, required) - The ID of the task

### Success Response
```json
{
  "success": true,
  "payload": [
    {
      "id": 1,
      "user_id": 1003,
      "task_id": 123,
      "message": "Task created",
      "created_at": "2025-11-23 16:00:00",
      "updated_at": "2025-11-23 16:00:00"
    },
    {
      "id": 2,
      "user_id": 1004,
      "task_id": 123,
      "message": "Status changed from 'todo' to 'in_progress'",
      "created_at": "2025-11-23 17:30:00",
      "updated_at": "2025-11-23 17:30:00"
    },
    {
      "id": 3,
      "user_id": 1003,
      "task_id": 123,
      "message": "Priority changed from 'medium' to 'high'",
      "created_at": "2025-11-23 18:45:00",
      "updated_at": "2025-11-23 18:45:00"
    }
  ],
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
        "task_id": ["Invalid task ID"]
      }
    }
  ]
}
```

### Error Response (401/403)
```json
{
  "success": false,
  "payload": null,
  "errors": [
    {
      "message": "Unauthorized or forbidden"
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
    {
      "message": "Task not found"
    }
  ]
}
```

## Task Field Reference

### Priority Values
- `low` - Low priority
- `medium` - Medium priority (default)
- `high` - High priority
- `critical` - Critical priority

### Status Values
- `backlog` - Backlog item
- `todo` - Not started (default)
- `in_progress` - Currently being worked on
- `review` - Under review
- `done` - Completed
- `blocked` - Blocked
