# Second Brain App

A lightweight second-brain web app for capturing ideas, notes, links, snippets, and images.

## Features

- Create, edit, delete items
- Item types: idea, note, link, snippet, image
- Auto-generated summary from saved content
- Auto-tag suggestion from text
- Search and filter by type/tag
- Image upload through Cloudinary
- MongoDB storage

## Local setup

1. Copy `.env.example` to `.env`
2. Fill in MongoDB and Cloudinary variables
3. Install dependencies
   ```bash
   npm install
   ```
4. Start the app
   ```bash
   npm run dev
   ```
5. Open `http://localhost:3001`

## Environment variables

- `PORT`
- `MONGODB_URI`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `CLOUDINARY_FOLDER`

## Future upgrades

- authentication
- AI summary and semantic search
- browser clipper
- related items suggestions
- daily digest
