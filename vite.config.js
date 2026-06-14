import {defineConfig} from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
    base: "./",
    plugins: [vue(), tailwindcss()],
    define: {
        CESIUM_BASE_URL: "'./assets/cesium/'",
    },

    server: {
        proxy: {
            '/geoserver': {
                target: 'http://[::1]:8080',
                changeOrigin: true,
            }
        }
    }
})
