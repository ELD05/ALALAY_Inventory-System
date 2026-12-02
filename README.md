# ALALAY Inventory System

An inventory web app with a Node.js + Express backend and MongoDB storage for accounts and products.

## How to run

You need [Node.js](https://nodejs.org/) installed.

**1. Configure MongoDB**

Create `backend/.env` and set your MongoDB connection string:

```env
MONGO_URI=mongodb://127.0.0.1:27017/alalay_inventory
```

For MongoDB Atlas, use your Atlas connection string instead. Keep `.env` private; it is ignored by Git.

**2. Start the backend**

Open a terminal in the project folder and run:

```bash
cd backend
npm install
npm start
```

When the MongoDB connection succeeds and you see `Server running at http://localhost:3000`, the backend is ready. Keep this terminal open.

**3. Open the website**

Open `registration.html` or `login.html` in your browser. In VS Code, right-click the file and choose **Open with Live Server**.

**4. Register and sign in**

Create an account on the registration page, then sign in. Registration and login both use the backend API; accounts are stored in MongoDB, and passwords are hashed before storage.
Use the avatar menu to log out. The `admin` account has an **Account management** page in the sidebar for viewing, editing, and deleting regular user accounts; the admin password is verified before each action. Regular users cannot access this page. Leave the new-password field blank when editing to keep the current password.

Notes:

- The backend must be running for login to work. Stop it with `Ctrl+C`.
- The registration endpoint is `POST /api/register`; login uses `POST /api/login`.
- Admin account management uses `POST /api/admin/accounts`, `PUT /api/admin/accounts/:id`, and `DELETE /api/admin/accounts/:id`.
- The administrator account name is reserved and cannot be registered as a regular account.
- Products and suppliers are sample data and reset when the page is refreshed.
