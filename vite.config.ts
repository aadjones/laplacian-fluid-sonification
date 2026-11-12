import { defineConfig } from 'vite';

/**
 * `host: true` serves the page to other devices on the same network, so an
 * iPad can open it. The relay passes controller messages (src/link.ts) from
 * one open page to all the others, over the channel the dev server already
 * keeps with every page.
 */
export default defineConfig({
  server: { host: true },
  plugins: [
    {
      name: 'lfs-controller-relay',
      configureServer(server) {
        for (const event of ['lfs:input', 'lfs:levels']) {
          server.ws.on(event, (data) => server.ws.send(event, data));
        }
      },
    },
  ],
});
