import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
      },
      // /itunes/search?… → https://itunes.apple.com/search?… (개발 서버가 대신 요청해서 CORS를 피함)
      '/itunes': {
        target: 'https://itunes.apple.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/itunes/, ''),
      },
      // /deezer/search?… → https://api.deezer.com/search?… (Deezer도 브라우저에서 바로 부르면 CORS로 막힘)
      '/deezer': {
        target: 'https://api.deezer.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/deezer/, ''),
      },
    },
  },
})
