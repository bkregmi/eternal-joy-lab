# Spiritual React

A static React frontend for the spiritual website, built with Vite and deployed to S3.

## Setup

1. Install dependencies (Node.js 22.12 or newer):
   ```bash
   npm ci
   ```

2. Run the app locally:
   ```bash
   npm start
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Notes

- This project is intentionally static and does not include server-side PHP features.
- Dynamic features such as login, database-backed mala tracking, or save-json will need a separate backend if you want them again.
- Raj Yoga is available from the main menu and includes Yogasana, Pranayama, chakra exploration, guided meditation, frequency audio, and Ask Guru.
- Ask Guru requires a separately deployed chat API. Set the GitHub production environment variable `GURU_API_URL` to its full endpoint URL and configure that API to allow requests from the deployed site; the Gemini API key must remain on the backend, never in the React build.

The production workflow continues to publish the `build/` directory to S3.
