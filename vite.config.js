
import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const sections = fileURLToPath(new URL('./sections/', import.meta.url));

/* MODULAR HTML SECTIONS */

function htmlSections() {
    return {
        name: 'portfolio-html-sections',

        transformIndexHtml: {
            order: 'pre',

            handler(html) {
                return html.replace(
                    /<!-- include: ([a-z-]+) -->/g,
                    (_, name) =>
                        readFileSync(
                            `${sections}${name}.html`,
                            'utf8'
                        ).trimEnd()
                );
            }
        },

        configureServer(server) {
            server.watcher.add(sections);

            server.watcher.on('change', (file) => {
                if (
                    file.startsWith(sections) &&
                    file.endsWith('.html')
                ) {
                    server.ws.send({
                        type: 'full-reload',
                        path: '*'
                    });
                }
            });
        }
    };
}

/* VITE CONFIGURATION */

export default defineConfig({

    base: '/portfolio/',

    plugins: [htmlSections()],

    server: {
        host: '0.0.0.0',
        port: 5173
    },

    /* MULTI-PAGE PRODUCTION BUILD */

    build: {
        rolldownOptions: {
            input: {
                home: fileURLToPath(
                    new URL('./index.html', import.meta.url)
                ),

                discBrake: fileURLToPath(
                    new URL('./projects/disc-brake.html', import.meta.url)
                ),

                integratedCircuit: fileURLToPath(
                    new URL('./projects/integrated-circuit.html', import.meta.url)
                ),

                ultrasonicSensor: fileURLToPath(
                    new URL('./projects/ultrasonic-sensor.html', import.meta.url)
                )
            }
        }
    }
});
