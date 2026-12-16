# Going live

You do every step here yourself. Nothing pushes or deploys on its own.

## 1. Check it on your computer

1. Follow "Run it" in the README.
2. Scan a real photo, create an account, reopen the report, and search your ZIP code.
3. Press Ctrl+C in the terminal to stop.

## 2. Push to GitHub

1. Make sure `.env` is **not** in the list of changed files. It holds your keys.
2. Commit, push, and merge into `main`.

## 3. Set a spending limit

In the Claude Console, set a monthly spend limit. The app has its own daily scan limit, and this is your backup.

## 4. Create the database

1. Sign up at MongoDB Atlas and create a **free** cluster. Choose **AWS**, in a region near your Render region.
2. Add a database user with a long generated password.
3. Copy the connection string (`mongodb+srv://...`) and put that password in it.

## 5. Create the site

1. In Render, choose **New**, then **Blueprint**, and pick your SkinCam repo.
2. Paste in `ANTHROPIC_API_KEY` and `MONGODB_URI` when asked. Render makes the Flask secret itself.
3. The first deploy will probably **fail**. That's expected, because Atlas doesn't know Render yet.
4. Open the service in Render and find its outbound IP addresses under **Connect**. Add each one in Atlas under **Network Access**.
5. Choose **Manual Deploy** in Render.

## 6. Check the live site

- [ ] `/api/health` shows `{"ok":true}`
- [ ] A scan works on your phone, using the camera
- [ ] Sign up, log out, log in, and reopen the report
- [ ] A doctor search shows real results, and you can save one
- [ ] Deleting a report and deleting your account both work

## Good to know

- Render's free plan sleeps after 15 minutes without visitors. The next visit takes about a minute to load, so open the site before you show it to anyone.
- Automatic deploys are off. After a new push, choose **Manual Deploy**.
- If a deploy breaks the site, use **Rollback** in Render.
