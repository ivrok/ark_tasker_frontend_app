# GitLab CI/CD Setup Guide

This guide explains how to set up GitLab CI/CD for the Ark Tasker Frontend application.

## Prerequisites

- A GitLab account and repository
- GitLab Runner installed and configured (or use GitLab.com shared runners)
- Access to configure CI/CD variables in GitLab

## Step 1: Push Your Code to GitLab

1. Create a new repository in GitLab (or use an existing one)
2. Add the GitLab remote to your local repository:

```bash
git remote add gitlab https://gitlab.com/your-username/ark-tasker-frontend.git
# Or if using SSH:
git remote add gitlab git@gitlab.com:your-username/ark-tasker-frontend.git
```

3. Push your code:

```bash
git push -u gitlab main
```

## Step 2: Configure CI/CD Variables

1. Navigate to your GitLab project
2. Go to **Settings** → **CI/CD** → **Variables**
3. Click **Expand** to reveal the variables section
4. Add the following variables:

### Required Variables

> **Recommendation:** To avoid conflicts, use the following addresses:
> - API address: `http://api.ark-tasker.local:8080`
> - Web application: `http://web.ark-tasker.local:5174`

| Variable Name | Value | Protected | Masked | Environment Scope |
|--------------|-------|-----------|--------|-------------------|
| `VITE_TASKER_WEB_APP_URL` | `http://web.ark-tasker.local:5174` | No | No | All |
| `VITE_TASKER_API_URL` | `http://api.ark-tasker.local:8080` | No | No | All |

### Optional Variables (for deployment)

If you're deploying to different environments, you can add environment-specific variables:

| Variable Name | Value | Protected | Masked | Environment Scope |
|--------------|-------|-----------|--------|-------------------|
| `STAGING_DEPLOY_KEY` | Your SSH private key | Yes | Yes | staging |
| `PRODUCTION_DEPLOY_KEY` | Your SSH private key | Yes | Yes | production |
| `DEPLOY_HOST` | Your server hostname | Yes | No | All |
| `DEPLOY_USER` | Your server username | Yes | No | All |

**Note:** 
- **Protected**: Check this if you want the variable only available in protected branches/tags
- **Masked**: Check this to hide the variable value in job logs (recommended for sensitive data)
- **Environment Scope**: Set to specific environment (staging, production) or "All" for all environments

## Step 3: Configure GitLab Runner

### Option A: Use GitLab.com Shared Runners (Recommended for beginners)

GitLab.com provides shared runners automatically. No additional setup required if you're using GitLab.com.

### Option B: Set Up Your Own Runner

If you need a custom runner or are using self-hosted GitLab:

1. Install GitLab Runner on your server/machine:
   - [Installation guide](https://docs.gitlab.com/runner/install/)

2. Register the runner:
   ```bash
   gitlab-runner register
   ```

3. When prompted, provide:
   - GitLab URL: `https://gitlab.com/` (or your GitLab instance URL)
   - Registration token: Found in **Settings** → **CI/CD** → **Runners** → **Expand**
   - Description: `ark-tasker-frontend-runner`
   - Tags: `docker` (must match tags in `.gitlab-ci.yml`)
   - Executor: `docker`
   - Default Docker image: `node:20`

## Step 4: Test the CI/CD Pipeline

1. Make a small change to your code (or just push the existing code)
2. Go to **CI/CD** → **Pipelines** in your GitLab project
3. You should see a pipeline running with the following stages:
   - **lint**: Runs ESLint checks
   - **build**: Builds the production bundle
   - **deploy**: (Manual) Deploys to staging/production

## Step 5: Configure Deployment (Optional)

The `.gitlab-ci.yml` file includes example deployment jobs. To set up actual deployment:

### For SSH/SCP Deployment

1. Generate an SSH key pair:
   ```bash
   ssh-keygen -t ed25519 -C "gitlab-ci@ark-tasker"
   ```

2. Add the public key to your server's `~/.ssh/authorized_keys`:
   ```bash
   cat ~/.ssh/id_ed25519.pub >> ~/.ssh/authorized_keys
   ```

3. Add the private key as a GitLab CI/CD variable:
   - Variable name: `STAGING_DEPLOY_KEY` or `PRODUCTION_DEPLOY_KEY`
   - Value: Contents of `~/.ssh/id_ed25519` (private key)
   - Mark as **Protected** and **Masked**

4. Update the deployment script in `.gitlab-ci.yml`:
   ```yaml
   script:
     - mkdir -p ~/.ssh
     - echo "$STAGING_DEPLOY_KEY" > ~/.ssh/id_ed25519
     - chmod 600 ~/.ssh/id_ed25519
     - ssh-keyscan -H $DEPLOY_HOST >> ~/.ssh/known_hosts
     - scp -r dist/* $DEPLOY_USER@$DEPLOY_HOST:/var/www/html/
   ```

### For Docker/Kubernetes Deployment

Update the deployment script to use your container orchestration commands:

```yaml
script:
  - docker build -t ark-tasker-frontend:$CI_COMMIT_SHORT_SHA .
  - docker push registry.example.com/ark-tasker-frontend:$CI_COMMIT_SHORT_SHA
  - kubectl set image deployment/ark-tasker-frontend frontend=registry.example.com/ark-tasker-frontend:$CI_COMMIT_SHORT_SHA
```

## Step 6: Protect Branches (Recommended)

1. Go to **Settings** → **Repository** → **Protected branches**
2. Protect the `main` branch:
   - **Allowed to merge**: Maintainers
   - **Allowed to push**: No one (use merge requests)
3. This ensures production deployments only happen from protected branches

## Pipeline Stages Explained

### Lint Stage
- Runs ESLint to check code quality
- Runs TypeScript type checking
- Only runs on merge requests, main, and develop branches

### Build Stage
- Installs dependencies
- Builds the production bundle
- Creates artifacts (dist folder) available for download
- Only runs on main, develop, and tags

### Deploy Stage
- **Staging**: Manual deployment from `develop` branch
- **Production**: Manual deployment from `main` branch or tags
- Requires manual approval (click "Play" button) for safety

## Troubleshooting

### Pipeline Fails at Lint Stage

- Check ESLint errors in the job logs
- Fix linting issues or adjust ESLint rules
- Ensure `package-lock.json` is committed

### Build Fails

- Verify environment variables are set correctly
- Check that all required dependencies are in `package.json`
- Review build logs for specific errors

### Deployment Fails

- Verify SSH keys are correctly configured
- Check server permissions and paths
- Ensure deployment variables are set for the correct environment scope

### Runner Not Picking Up Jobs

- Verify runner tags match `.gitlab-ci.yml` tags (`docker`)
- Check runner status in **Settings** → **CI/CD** → **Runners**
- Ensure runner is active and not paused

## Best Practices

1. **Use Merge Requests**: Always use merge requests for code review before merging to main
2. **Test Locally**: Run `npm run lint` and `npm run build` before pushing
3. **Tag Releases**: Use Git tags for production releases (e.g., `v1.0.0`)
4. **Monitor Pipelines**: Regularly check pipeline status and fix failing tests
5. **Secure Variables**: Always mark sensitive variables as "Masked" and "Protected"
6. **Environment Separation**: Use different variables for staging and production

## Additional Resources

- [GitLab CI/CD Documentation](https://docs.gitlab.com/ee/ci/)
- [GitLab Runner Documentation](https://docs.gitlab.com/runner/)
- [CI/CD Variables Documentation](https://docs.gitlab.com/ee/ci/variables/)

