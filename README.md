# Left on Another World

An interactive archive for the NASA Space Apps Challenge **Abandoned but not Forgotten: Storytelling about NASA's Discarded Equipment on the Moon and Mars**. Developed by Aakil Ahamed and Hafeel Faleel.

## Run on Windows

1. Install Node.js 22 or newer. The current project was built with Node.js 24.
2. Open PowerShell and change to the `offworld-archive` folder, the folder containing `package.json`.
3. Run:

   ```powershell
   npm.cmd ci
   npm.cmd run dev
   ```

4. Open the Local URL Vite prints, usually http://localhost:5173/. Use Ctrl+C to stop the server.

On macOS or Linux, use `npm` instead of `npm.cmd`. For the built version, run `npm run build` and then `npm run preview`. The first install needs internet access. The archive, images, Inter font, and 3D model assets are served locally after installation. Source links open external sites.

## Explore the archive

Browse 16 spacecraft and the Apollo 15 ALSEP science station. Use the world filters or search for a mission, open its story, orbit the hardware, and try the mission check. Quiz progress stays on that browser. A WebGL-capable browser is needed for the 3D view, and every story also has an image and a text description.

Falcon and ALSEP share [NSSDCA record 1971-063C](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1971-063C). Falcon's 3D view uses the NASA Lunar Module mesh and includes the [NSSDCA diagram](https://nssdc.gsfc.nasa.gov/image/spacecraft/apollo_lm_diagram.gif) as a labeled reference. Eagle and Falcon share the NASA lunar module mesh, and Viking 1 and 2 share the NASA Viking lander mesh. The rover and ALSEP are reference-based reconstructions. Mission records and image and model credits appear inside the stories. Inter is included with its Open Font License.

React drives the archive, Three.js renders the hardware, and Anime.js powers chapter transitions and model demonstrations.


The footer uses the official NASA Space Apps Challenge logo from https://www.spaceappschallenge.org/brand/. The hero parallax respects reduced-motion preferences.
