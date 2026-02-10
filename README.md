# Portfolio & Sales Tracking App

A professional personal portfolio and sales tracking web application for a freelance web developer. Built with **HTML, CSS, and JavaScript** (no React/Next.js). Uses **Firebase Authentication** (Google Sign-In) and **Firebase Firestore** for data.

## Features

- **Public portfolio** – Home, portfolio section (websites sold), about, contact. Content is loaded from Firestore.
- **Admin dashboard** (protected) – Only signed-in users can access `admin.html`.
  - **Dashboard** – Total websites sold, total earnings, this month’s sales, recent clients.
  - **Add Website Sale** – Form to add a new sale (client, shop, type, price, date, link, notes). Stored in Firestore.
  - **Manage Records** – List all sales, edit and delete. Updates sync to Firestore.
  - **Edit Portfolio Content** – Edit hero title, hero subtitle, about text, contact email and phone. Stored in Firestore and shown on the public site.
- **Google Sign-In** – Firebase Authentication with Google. Non-authenticated users only see the public portfolio; admin pages require login.

## Setup

1. **Firebase project**
   - Create a project at [Firebase Console](https://console.firebase.google.com).
   - Enable **Authentication** → **Sign-in method** → **Google**.
   - Create a **Firestore** database (start in test mode or set rules as below).

2. **Firestore rules (recommended)**
   - Allow read for portfolio and sales for everyone (public site).
   - Allow write for sales and `portfolioContent` only when `request.auth != null`.

   Example:

   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /sales/{id} {
         allow read: if true;
         allow write: if request.auth != null;
       }
       match /portfolioContent/{id} {
         allow read: if true;
         allow write: if request.auth != null;
       }
     }
   }
   ```

3. **App config**
   - Open **Project settings** → **Your apps** → add a web app if needed, copy the config.
   - Edit `js/firebase-config.js` and replace the placeholder `firebaseConfig` with your project’s `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`.

4. **Run locally**
   - Serve the folder over HTTP (e.g. `npx serve .` or your local server). Firebase Auth and Firestore need to run from a proper origin (e.g. `http://localhost:3000`).
   - Add `http://localhost:3000` (or your URL) to **Authentication** → **Settings** → **Authorized domains** if you use localhost.

## Project structure

```
portfolio-app/
├── index.html          # Public portfolio page
├── admin.html          # Admin dashboard (protected)
├── css/
│   └── style.css       # Shared styles
├── js/
│   ├── firebase-config.js  # Firebase init (put your config here)
│   ├── auth.js         # Google sign-in/out on public page
│   ├── public.js       # Load portfolio content & sales on index.html
│   └── admin.js        # Admin auth guard, dashboard, add/edit/delete, edit content
├── .env.example
└── README.md
```

## Firestore collections

- **`sales`** – Each document: `clientName`, `shopName`, `phone`, `websiteType`, `price`, `date` (Timestamp), `websiteLink`, `notes`.
- **`portfolioContent`** – Document id `site`: `heroTitle`, `heroSubtitle`, `aboutText`, `contactEmail`, `contactPhone`. Create this document (e.g. from “Edit Portfolio Content” in admin) to control the public site text.

## Tech stack

- HTML5, CSS3, JavaScript (vanilla)
- Firebase Authentication (Google)
- Firebase Firestore
- Responsive layout, simple dark theme
