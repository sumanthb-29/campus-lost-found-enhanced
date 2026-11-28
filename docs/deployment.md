# GitHub and Deployment Checklist

## GitHub

1. Create a new repository in your own GitHub account.
2. From the project root, run:

```bash
git init
git add .
git status
git commit -m "Build Campus Lost and Found Portal"
git branch -M main
git remote add origin YOUR_GITHUB_REPOSITORY_URL
git push -u origin main
```

3. Confirm `.env` and `node_modules/` are not tracked. `.gitignore` excludes them. Never commit database credentials or real student data.

## Cloud deployment

1. Ask the instructor which hosting providers are approved.
2. Create a MongoDB Atlas database or other approved persistent database.
3. Create a web service from your GitHub repository.
4. Build/install command: `npm install`.
5. Start command: `npm start`.
6. Set environment variables in the host dashboard: `PORT` (if required by host), `MONGODB_URI`, `JWT_SECRET` (random secret at least 24 characters), `JWT_EXPIRES_IN`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `NODE_ENV=production`.
7. Seed the database once using a secure deployment shell or a controlled local connection. Do not expose seed credentials publicly.
8. Configure persistent or managed image storage before relying on user uploads. Local ephemeral disk may be cleared during redeploys.
9. Test the deployed `/api/health`, registration, login, item report, image upload, claims and admin routes.
10. Add the real deployed URL and screenshots to the project report.

Deployment is not performed by this ZIP. You must create your own accounts, configure secrets, deploy and verify the live application.
