# Second Brain App

A lightweight second-brain web app for capturing ideas, notes, links, snippets, and images.

## Features

- Single-user login
- Create, edit, delete items
- Item types: idea, note, link, snippet, image
- Auto-generated summary from saved content
- Auto-tag suggestion from text
- Search and filter by type/tag
- Image upload through Cloudinary
- MongoDB storage
- Optional AI summary with OpenAI

## Local setup

1. Copy `.env.example` to `.env`
2. Fill in MongoDB, Cloudinary, auth, and optional OpenAI variables
3. Install dependencies
   ```bash
   npm install
   ```
4. Start the app
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3001/login`

## Environment variables

- `PORT`
- `MONGODB_URI`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_FOLDER`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `JWT_SECRET`
- `OPENAI_API_KEY` (optional)
- `OPENAI_MODEL` (optional)

## Render deployment

This repo includes `render.yaml`.

If you deploy manually on Render:
- Build Command: `npm install`
- Start Command: `npm start`

Required environment variables:
- `NODE_ENV=production`
- `MONGODB_URI`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_FOLDER`
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `JWT_SECRET`
- `OPENAI_API_KEY` (optional)
- `OPENAI_MODEL=gpt-4o-mini`
