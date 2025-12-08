# Ark Tasker Frontend

Ark Tasker is a React + Vite front-end for managing organisations, projects, and tasks with role-based access control. Cloud admins can manage organisations and users; organisation admins and project managers can manage projects and tasks; members focus on their own work. The app integrates with the Tasker REST API for authentication, projects, tasks, comments, dependencies, notifications, and activity history.

Key flows:
- **Authentication**: Two-step auth — login, then select an organisation to scope your session (JWT).
- **Projects**: Grid with search, filters, active/archived toggle; project detail page shows status, manager, team, and a Kanban-style board of tasks grouped by status.
- **My Tasks**: Filterable/sortable task table (status, priority, project, due date) with quick status updates; open task detail pages for full editing (permissions-based), dependencies, activity history, and comments.
- **Notifications**: Header bell with unread count; dropdown lists unread/read notifications, links to related task/project, mark single or all as read.
- **Activity & Comments**: Each task tracks a history log; comments respect role-based permissions.

## Running the project
See `docs/running.md` for setup, environment variables, and commands.

## CI/CD Setup
See `docs/gitlab-setup.md` for GitLab CI/CD configuration and deployment setup.