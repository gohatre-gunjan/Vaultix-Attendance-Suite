# Vaultix Attendance Suite

A simple React + Vite assessment project containing:
- Employee Attendance App (login, check-in, check-out, attendance history)
- Responsive Admin Dashboard (attendance records, date filter, status filter, summary cards)

## Run locally

1. Extract the ZIP.
2. Install Node.js (LTS) if it is not already installed: https://nodejs.org/
3. Open this folder in VS Code.
4. Open Terminal > New Terminal and run:

   npm install
   npm run dev

5. Open the local URL shown in the terminal (usually http://localhost:5173).

## How to test

- Open **Employee App**.
- Sign in with a name and any valid email address (demo login).
- Click **Check in**, then **Check out**. The browser saves the record in Local Storage.
- Open **Admin Dashboard** from the top navigation. The record should appear there.
- Use the date and status filters to filter records.

## Build for deployment

Run:

   npm run build

The deployable production files are created in `dist/`.

## Important notes

- This is a front-end assessment demo. It uses browser Local Storage, as permitted in the task.
- Employee App and Admin Dashboard are two views in the same React project so they can share records in the same browser.
- For a real company attendance system, authentication, employee roles, and shared database storage would need a secure backend.
- Review and understand the code before submitting. Update branding or details only if your assessor asks. Be prepared to explain the logic.
