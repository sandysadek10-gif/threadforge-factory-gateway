# Threadforge Factory Gateway

Design and build the Authentication interface for THREADFORGE ("Clothing Factory Intelligence & Optimization System") in React/Tailwind with a dark industrial intelligence aesthetic matching the existing splash screen identity:

- Color system & mood: Deep navy background, subtle gold accents (champagne gold), subtle violet and cyan ambient glows, crisp typography, clean borders, refined spacing, and accessible contrast. Keep gold as a refined accent rather than overwhelming the card.

- Layout & hierarchy: Centered or clean split-panel layout with a well-proportioned authentication card. Make sure icons (including the Google icon at ~18px–20px), tabs, inputs, dropdowns, password visibility toggle, buttons, and alert banners are cleanly aligned and properly sized with no oversized graphics or cluttered text.

- Authentication modes & flows:

  1. Sign In: Email address, Password (with show/hide toggle), Workspace Role & Context selector (Factory Owner, Factory Manager, Production Manager, Inventory Manager, Financial Administrator, Authorized Employee), "Forgot password?" trigger, "Continue with Google" button (clearly indicating OAuth backend integration is required and no bypass login occurs), and primary submit button.

  2. Create Account: Full Name, Email address, Workspace Role & Context selector, Password (with clear strength rules: min 8 chars, at least 1 uppercase letter, at least 1 number), Confirm Password, and Factory Onboarding Intent (Create a new factory workspace vs. Join an existing factory via invitation).

  3. Password Recovery: Email input, send recovery request action, and clear return-to-Sign-In action.

- Validation & states: Strict client-side input validation with clear inline/alert error messages, loading states, and clear status messaging that authentication/Google OAuth connects to the Python backend rather than granting fake access. Do not hardcode real user or factory names as live data.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f5a48488-fd4c-4ce3-b657-9a0c5e1ae536).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
