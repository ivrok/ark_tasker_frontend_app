# Projects API

## GET /projects

- **Auth:** Required
- **Description:** Retrieves all projects associated with the authenticated user

### Success Response (200)
```json
{
"success": true,
"payload": [
{
"id": 1,
"organisation_id": 1,
"title": "Website Revamp",
"description": "Complete redesign of company website",
"status": "active",
"created_at": "2024-01-15 10:30:00",
"updated_at": "2024-01-15 10:30:00"
},
{
"id": 2,
"organisation_id": 1,
"title": "Mobile App Development",
"description": "New mobile application for iOS and Android",
"status": "active",
"created_at": "2024-01-16 14:20:00",
"updated_at": "2024-01-16 14:20:00"
}
],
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

## GET /projects/{id}

- **Auth:** Required
- **Permissions:** PROJECT_VIEW or PROJECT_MEMBER_MANAGE
- **Description:** Retrieves a specific project by ID

### Success Response (200)
```json
{
    "success": true,
    "payload": {
        "id": 1,
        "manager_id": 1002,
        "title": "Onboarding Portal",
        "description": "Internal project to streamline onboarding process.",
        "start_date": null,
        "end_date": null,
        "status": "active",
        "created_at": "2025-11-23 16:31:03",
        "updated_at": "2025-11-23 16:31:03",
        "organisation_id": 1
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
        "Project not found"
    ]
}
```

### Error Response (403)
```json
{
    "success": false,
    "payload": null,
    "errors": [
        "You can only access resources within your own organisation."
    ]
}
```

## POST /projects

- **Auth:** Required
- **Permissions:** PROJECT_CREATE
- **Validator:** ProjectCreateValidatorRules

### Request Body
```json
{
"organisation_id": 1,
"title": "Website Revamp",
"description": "Complete redesign of company website",
"status": "active",
"manager_id": 1
}
```

### Success Response (201)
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
"Validation failed: title is required"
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
- **Validator:** ProjectUpdateValidatorRules

### Request Body
```json
{
"title": "Website Revamp v2",
"description": "Updated project description",
"status": "in_progress",
"manager_id": 1
}
```

### Success Response (200)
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
- **Validator:** ProjectDeleteValidatorRules

### Success Response (204)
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
- **Validator:** ProjectMemberAddValidatorRules
- **Description:** Add a member to a project

### Request Body
```json
{
"user_id": 5
}
```

### Success Response (201)
```json
{
"success": true,
"payload": {
"member": {
"project_id": 1,
"user_id": 5,
"created_at": "2025-11-18 14:30:00",
"updated_at": "2025-11-18 14:30:00"
}
},
"errors": []
}
```

### Error Response (400)
```json
{
"success": false,
"errors": [
"Validation failed: user_id is required"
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
- **Validator:** ProjectMemberUpdateValidatorRules
- **Description:** Update a project member

### Request Body
```json
{
"user_id": 5
}
```

### Success Response (200)
```json
{
"success": true,
"payload": {
"member": {
"project_id": 1,
"user_id": 5,
"created_at": "2025-11-18 14:30:00",
"updated_at": "2025-11-18 14:35:00"
}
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
- **Validator:** ProjectMemberDeleteValidatorRules
- **Description:** Remove a member from a project

### Success Response (204)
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

## GET /projects/{id}/members

- **Auth:** Required
- **Permissions:** PROJECT_VIEW or PROJECT_MEMBER_MANAGE
- **Description:** Retrieves all members of a specific project

### Success Response (200)
```json
{
    "success": true,
    "payload": {
        "members": [
            {
                "project_id": 1,
                "user_id": 3,
                "user_name": "Test member test 2",
                "user_email": "test@test.test",
                "created_at": "2025-11-17 13:58:44",
                "updated_at": "2025-11-18 12:09:43"
            },
            {
                "project_id": 1,
                "user_id": 5,
                "user_name": "John Doe",
                "user_email": "john.doe@example.com",
                "created_at": "2025-11-18 09:15:22",
                "updated_at": "2025-11-18 09:15:22"
            }
        ]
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
        "You can only access resources within your own organisation."
    ]
}
```

### Error Response (404)
```json
{
    "success": false,
    "errors": [
        "Project not found"
    ]
}
```
