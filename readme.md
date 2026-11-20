# StreamSphere

## Run locally

1. Install [Node.js](https://nodejs.org/) (version 18 or newer).
2. From this folder, install dependencies:

   ```sh
   npm.cmd install
   ```

3. Start the development server:

   ```sh
   npm.cmd run dev
   ```

4. Open [http://localhost:5173](http://localhost:5173).

The app can start without backend credentials. To use Appwrite features, copy
`.env.example` to `.env` and set the Appwrite endpoint, project, database, and
storage bucket values. Copy the exact, region-specific API Endpoint shown in
your Appwrite project settings; using a different region causes account and
signup requests to fail. If using `http://127.0.0.1:5173`, add `127.0.0.1` as
a Web platform in Appwrite; use `localhost` instead when opening the app at
`http://localhost:5173`. Restart Vite after changing `.env`. LiveKit streaming also requires its Appwrite Function
and server-side credentials; never put LiveKit secrets in `VITE_` variables.
Create an Appwrite Auth account before signing in. The login form stays disabled
until the required Appwrite project and database settings are present.

Home, Browse, Search, and category pages show recorded YouTube videos from
Rockstar Games, Free Fire, PUBG Mobile, Hindi music, travel, podcasts, and art.
These are recordings, not live broadcasts, and are not presented with simulated
viewer counts.

Recorded videos play inside the local StreamSphere watch page. Some publishers
restrict embedding, so a recording may not play in every region or browser. Use
**Play from this device** on the player to load your own MP4/WebM video into the
native player; the file stays in your browser and is not uploaded. No copyrighted
gameplay or music video files are bundled with this project.

Run `npm.cmd run build` to type-check and create a production build, or
`npm.cmd run preview` to serve that build locally. Use `npm` instead of
`npm.cmd` in shells where the `npm` command is not blocked by PowerShell's
execution policy.
"# StreamSphere" 
