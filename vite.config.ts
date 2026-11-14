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
        // Under the addresses the server prints, say what to open where when
        // the piece runs in two halves. Worked out on every start, so the
        // iPad's address follows the network.
        const printUrls = server.printUrls.bind(server);
        server.printUrls = () => {
          printUrls();
          const local = server.resolvedUrls?.local[0];
          console.log('\n  With an iPad:');
          if (local) console.log(`  ➜  Here:    ${local}?display  (click once for sound)`);
          for (const url of server.resolvedUrls?.network ?? []) {
            console.log(`  ➜  iPad:    ${url}?controller`);
          }
        };
        for (const event of ['lfs:input', 'lfs:state']) {
          server.ws.on(event, (data) => server.ws.send(event, data));
        }
      },
    },
  ],
});
