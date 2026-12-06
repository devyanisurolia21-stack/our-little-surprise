# Our Little Surprise

A photo-free, romantic anniversary microsite for Abhishek.

## Files
- `index.html` — page content and wording
- `style.css` — burgundy / parchment design
- `script.js` — envelope opening interaction
- `functions/_middleware.js` — server-side password gate for Cloudflare Pages

## Important privacy notes
- No photos are included.
- No analytics or tracking scripts are included.
- The password is NOT stored in the public website files.
- The Cloudflare Pages middleware protects the page and its assets before serving them.
- Use a unique password and do not reuse an email, banking, or device password.
- The page uses system fonts only; it makes no third-party font, image, or analytics requests.

## Local preview
For a quick design preview, open `index.html` in a browser. This local preview does not include the server-side password gate. Do not upload this folder to a static host without configuring the middleware and secrets.

## Publishing with password protection
This project is structured for Cloudflare Pages:
1. Create a private GitHub repository and upload the contents of this folder.
2. In Cloudflare, create a Pages project connected to that repository.
3. Set the build command to blank / none and the output directory to `/` (or the project root, as supported by the Pages setup).
4. In Pages > Settings > Variables and Secrets, add:
   - `ANNIVERSARY_PASSWORD` (Secret): the password you choose for Abhishek.
   - `COOKIE_SECRET` (Secret): a long random value generated privately, at least 32 random characters.
5. Deploy and test in a private/incognito browser before sharing.
6. Keep the repository private. Do not put either secret in source files or chat messages.

Cloudflare's Pages Functions middleware must be deployed with the static files. Confirm the deployment logs show the function is active before sharing. The access cookie expires after 14 days.
