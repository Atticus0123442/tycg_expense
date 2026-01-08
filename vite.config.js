import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  server: {
    proxy: {
      // 只要網址包含 '/tycg/api'，就導向到目標後端
      '/tycg/api': {
        target: 'http://172.18.42.190:8080',
        changeOrigin: true,
        secure: false,
        // 如果後端路徑本身就有 /tycg/api，就不需要 rewrite
        // rewrite: (path) => path.replace(/^\/api/, '') 
      }
    }
  }
});
