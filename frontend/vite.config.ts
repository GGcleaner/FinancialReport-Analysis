import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    // 强制预构建 lucide-react，避免动态导入被浏览器扩展拦截
    include: ['lucide-react'],
  },
  build: {
    // 确保构建时正确处理 lucide-react
    commonjsOptions: {
      include: [/lucide-react/, /node_modules/],
    },
  },
});
