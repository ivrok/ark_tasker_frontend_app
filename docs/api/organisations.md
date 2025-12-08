# Organisations API

## GET /organisations

- **Auth:** Required

### Description
Returns a list of organisations. Cloud admins can see all organisations, while regular users can only see their own organisation.

### Success Response
```json
{
  "success": true,
  "payload": [
    {
      "id": 1,
      "name": "Acme Inc"
    },
    {
      "id": 2,
      "name": "Tech Corp"
    }
  ],
  "errors": []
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

## GET /organisations/get_current

- **Auth:** Required

### Description
Returns the current user's organisation.

### Success Response
```json
{
  "success": true,
  "payload": {
    "id": 1,
    "name": "Acme Inc"
  },
  "errors": []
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

## GET /organisations/{id}/members

- **Auth:** Required
- **Permissions:** ORGANISATION_MEMBER_VIEW

### Description
Returns a list of all members in an organisation. Only cloud admins can view members of any organisation; other users can only view members of their own organisation.

### URL Parameters
- `id` (integer, required) - Organisation ID

### Success Response
```json
{
  "success": true,
  "payload": [
    {
      "id": 1,
      "user_id": 42,
      "role": "admin",
      "name": "John Doe",
      "email": "john.doe@example.com"
    },
    {
      "id": 2,
      "user_id": 43,
      "role": "member",
      "name": "Jane Smith",
      "email": "jane.smith@example.com"
    }
  ],
  "errors": []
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

### Error Response (403 - Different Organisation)
```json
{
  "success": false,
  "errors": [
    "You can only view members of your own organisation."
  ]
}
```

### Error Response (404)
```json
{
  "success": false,
  "errors": [
    "Organisation not found"
  ]
}
```

## GET /organisations/{id}/members/by-role

- **Auth:** Required
- **Permissions:** ORGANISATION_MEMBER_VIEW

### Description
Returns a list of members in an organisation filtered by role. Only cloud admins can view members of any organisation; other users can only view members of their own organisation.

### URL Parameters
- `id` (integer, required) - Organisation ID

### Query Parameters
- `role` (string, required) - Role to filter by. Possible values: `cloud_admin`, `admin`, `manager`, `member`

### Example Request
```
GET /organisations/1/members/by-role?role=admin
```

### Success Response
```json
{
  "success": true,
  "payload": {
    "members": [
      {
        "organisation_id": 1,
        "user_id": 42,
        "role": "admin",
        "user_name": "John Doe",
        "user_email": "john.doe@example.com",
        "created_at": "2025-01-15 10:30:00",
        "updated_at": "2025-01-15 10:30:00"
      },
      {
        "organisation_id": 1,
        "user_id": 45,
        "role": "admin",
        "user_name": "Sarah Johnson",
        "user_email": "sarah.johnson@example.com",
        "created_at": "2025-01-16 14:20:00",
        "updated_at": "2025-01-16 14:20:00"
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
    "Invalid role specified"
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

### Error Response (403 - Different Organisation)
```json
{
  "success": false,
  "errors": [
    "You can only view members of your own organisation."
  ]
}
```

### Error Response (404)
```json
{
  "success": false,
  "errors": [
    "Organisation not found"
  ]
}
```

## POST /organisations

- **Auth:** Required
- **Permissions:** ORGANISATION_CREATE
- **Validator:** OrganisationCreateValidatorRules

### Request Body
```json
{
  "name": "Acme Inc"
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

## PUT /organisations/{id}

- **Auth:** Required
- **Permissions:** ORGANISATION_UPDATE
- **Validator:** OrganisationUpdateValidatorRules

### URL Parameters
- `id` (integer, required) - Organisation ID

### Request Body
```json
{
  "name": "Acme Corp"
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
    "Organisation not found"
  ]
}
```

## DELETE /organisations/{id}

- **Auth:** Required
- **Permissions:** ORGANISATION_DELETE
- **Validator:** OrganisationDeleteValidatorRules

### URL Parameters
- `id` (integer, required) - Organisation ID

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
    "Organisation not found"
  ]
}
```

## POST /organisations/{id}/members

- **Auth:** Required
- **Permissions:** ORGANISATION_MEMBER_MANAGE
- **Validator:** OrganisationMemberAddValidatorRules

### Description
Adds an existing user to an organisation by user ID.

### URL Parameters
- `id` (integer, required) - Organisation ID

### Request Body

**Required Fields:**
- `user_id` (integer) - ID of the user to add
- `role` (string) - User role in the organisation. Possible values: `cloud_admin`, `admin`, `manager`, `member`

```json
{
  "user_id": 42,
  "role": "member"
}
```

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
    "Organisation not found"
  ]
}
```

## POST /organisations/{id}/members/add_by_email

- **Auth:** Required
- **Permissions:** ORGANISATION_MEMBER_MANAGE
- **Validator:** OrganisationMemberAddByEmailValidatorRules

### Description
Adds an existing user to an organisation by their email address. Only cloud admins can add members to any organisation; other users can only add members to their own organisation.

### URL Parameters
- `id` (integer, required) - Organisation ID

### Request Body

**Required Fields:**
- `email` (string) - Email address of the user to add
- `role` (string) - User role in the organisation. Possible values: `cloud_admin`, `admin`, `manager`, `member`

```json
{
  "email": "john.doe@example.com",
  "role": "member"
}
```

### Success Response
```json
{
  "success": true,
  "payload": {
    "user_id": 42,
    "organisation_id": 1,
    "role": "member"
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

### Error Response (403 - Different Organisation)
```json
{
  "success": false,
  "errors": [
    "You can only add members to your own organisation."
  ]
}
```

### Error Response (404 - Organisation)
```json
{
  "success": false,
  "errors": [
    "Organisation not found"
  ]
}
```

### Error Response (404 - User)
```json
{
  "success": false,
  "errors": [
    "User with this email not found"
  ]
}
```

### Error Response (409 - Already Member)
```json
{
  "success": false,
  "errors": [
    "User is already a member of this organisation"
  ]
}
```

## PUT /organisations/{id}/members

- **Auth:** Required
- **Permissions:** ORGANISATION_MEMBER_MANAGE
- **Validator:** OrganisationMemberUpdateValidatorRules

### Description
Updates a member's role in an organisation.

### URL Parameters
- `id` (integer, required) - Organisation ID

### Request Body

**Required Fields:**
- `user_id` (integer) - ID of the user to update
- `role` (string) - New user role. Possible values: `cloud_admin`, `admin`, `manager`, `member`

```json
{
  "user_id": 42,
  "role": "manager"
}
```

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
    "Organisation member not found"
  ]
}
```

## DELETE /organisations/{org_id}/members/{user_id}

- **Auth:** Required
- **Permissions:** ORGANISATION_MEMBER_MANAGE
- **Validator:** OrganisationMemberDeleteValidatorRules

### Description
Removes a user from an organisation.

### URL Parameters
- `org_id` (integer, required) - Organisation ID
- `user_id` (integer, required) - User ID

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
    "Organisation member not found"
  ]
}
```