# Turn on invite-only editing (one time)

1. Go to https://console.firebase.google.com with your **personal** Google account and create a project. Analytics is not needed.
2. **Authentication** > Sign-in method > enable **Google**.
3. **Authentication** > Settings > Authorized domains > add `tfatnta7.github.io`.
4. **Firestore Database** > Create database (production mode).
5. **Firestore** > Rules > paste the contents of `firestore.rules` > Publish.
6. **Project settings** > Your apps > add a Web app > copy the `firebaseConfig` object into `config.js`:
   `window.FIREBASE_CONFIG = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };`

## Invite a relative
**Firestore** > Data > collection `editors` > add a document whose **ID is their Google email in lowercase**.
Add any field, for example `name`. Add yourself first. Delete the document to remove access.

## Good to know
- Anyone with the link can view everything, including photos and notes. Don't add private details about living people.
- Edits are stored in Firestore on top of `data.js`. "Download backup" saves the full current tree.
