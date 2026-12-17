# Firebase Setup Guide

SpendSense uses Firebase Authentication and Cloud Firestore. Follow these steps to configure your project.

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" and follow the setup wizard
3. Note your project ID — you'll need it for environment variables

## 2. Enable Authentication

1. In the Firebase Console, go to **Build > Authentication**
2. Click "Get Started"
3. Enable the following sign-in providers:
   - **Email/Password**: Toggle on
   - **Google**: Toggle on (configure OAuth consent screen if prompted)
4. Save changes

## 3. Create Firestore Database

1. Go to **Build > Firestore Database**
2. Click "Create database"
3. Choose **Start in test mode** (you'll replace rules with `firestore.rules` afterward)
4. Select a location closest to your users
5. Click "Enable"

## 4. Deploy Security Rules & Indexes

### Using Firebase CLI

```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Initialize in your project directory
cd /d/spendsense
firebase init firestore

# Deploy rules and indexes
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
```

### Using Firebase Console

1. Go to **Build > Firestore Database > Rules**
2. Replace the contents with `firestore.rules` from this repo
3. Click "Publish"
4. Go to **Indexes** and create the composite indexes listed in `firestore.indexes.json`

## 5. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the values from your Firebase project settings:

### Client Config (from Project Settings > General > Your apps > Web app)

| Variable | Source |
|----------|--------|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `<project-id>.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Your project ID |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `<project-id>.appspot.com` |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Sender ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | App ID |

### Admin Config (from Project Settings > Service Accounts)

Generate a new private key (Service Account) and copy:

| Variable | Source |
|----------|--------|
| `FIREBASE_PROJECT_ID` | Your project ID |
| `FIREBASE_CLIENT_EMAIL` | Service account email |
| `FIREBASE_PRIVATE_KEY` | Private key (include newlines as `\n`) |

⚠️ **Never commit `.env.local`** — it contains live credentials.

## 6. Add Your Domain to Auth Redirects

In Firebase Console > Authentication > Settings > Authorized domains, add:
- `localhost` (for development)
- Your production domain

## 7. Run the App

```bash
cd /d/spendsense
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Firestore not initialized" | Check `NEXT_PUBLIC_FIREBASE_*` env vars are set |
| "Invalid API key" | Verify your Firebase config values match the project |
| Permission denied on Firestore | Deploy `firestore.rules` and sign in as a user |
| Google sign-in fails | Enable Google provider in Firebase Auth and add domain to authorized domains |
| Admin SDK credential errors | Verify `FIREBASE_PRIVATE_KEY` has proper `\n` escape sequences |
