# StreamSphere

A local-first streaming and video discovery experience for recorded YouTube content, built with React, Vite, and TypeScript.

## Features

- Browse recorded YouTube videos across gaming, music, travel, podcasts, and art
- Watch videos directly inside the StreamSphere player
- Play local MP4 or WebM files from your device
- Play local media without uploading files to a server
- Search and filter content by category
- Appwrite authentication and database support
- LiveKit integration for supported streaming workflows

> Recorded videos are not presented as live broadcasts or with simulated viewer counts.

## Screenshot

<!-- Add your application screenshot here -->
https://github.com/shaikabdulkalam959-art/StreamSphere/blob/main/Screenshot%202026-12-02%20124643.png
https://github.com/shaikabdulkalam959-art/StreamSphere/blob/main/Screenshot%202026-12-02%20125648.png
https://github.com/shaikabdulkalam959-art/StreamSphere/blob/main/Screenshot%202026-12-02%20125706.png
https://github.com/shaikabdulkalam959-art/StreamSphere/blob/main/Screenshot%202026-12-02%20125718.png

> Place the screenshot in a `screenshots` folder and update the image path if needed.

## Technology Stack

- React
- Vite
- TypeScript
- Appwrite
- LiveKit

## Prerequisites

- Node.js 18 or newer
- npm

## Run Locally

1. Clone the repository:

   ```sh
   git clone https://github.com/shaikabdulkalam959-art/StreamSphere.git
   cd StreamSphere
   ```

2. Install dependencies:

   ```sh
   npm.cmd install
   ```

3. Start the development server:

   ```sh
   npm.cmd run dev
   ```

4. Open `http://localhost:5173` in your browser.

If `npm.cmd` is blocked by PowerShell execution policy, use `npm` instead:

```sh
npm install
npm run dev
```

## Appwrite Configuration

The application can run without backend credentials. To enable Appwrite features:

1. Copy `.env.example` to `.env`.

   ```sh
   copy .env.example .env
   ```

2. Add the Appwrite endpoint and project settings:

   ```env
   VITE_APPWRITE_ENDPOINT=https://REGION.cloud.appwrite.io/v1
   VITE_APPWRITE_PROJECT_ID=your-project-id
   VITE_APPWRITE_DATABASE_ID=your-database-id
   VITE_APPWRITE_STORAGE_BUCKET_ID=your-bucket-id
   ```

3. Restart the Vite development server after changing `.env`.

### Important Appwrite Setup

- Use the exact region-specific API endpoint from the Appwrite project settings.
- Create an Appwrite authentication account before signing in.
- For `http://127.0.0.1:5173`, add `127.0.0.1` as a Web platform.
- For `http://localhost:5173`, add `localhost` as a Web platform.
- Required project and database settings must be configured before the login form is enabled.

## LiveKit Configuration

LiveKit streaming requires an Appwrite Function and server-side credentials.

> Never place LiveKit secrets in environment variables beginning with `VITE_`, since those values are included in frontend output.

## Playing Videos

StreamSphere includes recorded YouTube videos for:

- Rockstar Games
- Free Fire
- PUBG Mobile
- Hindi music
- Travel
- Podcasts
- Art

### Recorded YouTube Videos

Videos open inside the StreamSphere watch page. Some publishers restrict embedding, so a video may not be available in every region or browser.

### Local Device Videos

Use **Play from this device** on the player to open an MP4 or WebM file:

- Files stay in the browser
- Files are not uploaded
- Playback uses the native browser player
- No copyrighted gameplay or music video files are bundled with this project



## Build for Production

Create a production build:

```sh
npm.cmd run build
```

Serve the production build locally:

```sh
npm.cmd run preview
```



## Contributing

Contributions are welcome:

1. Fork the repository
2. Create a new feature branch
3. Commit your changes
4. Submit a pull request
