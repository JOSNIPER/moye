import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    // 按域拆包：组件库 / 双编辑器 / 框架运行时，配合路由懒加载按需加载
    chunkSizeWarningLimit: 1500, // 组件库/编辑器/codemirror  chunk 天然偏大，已按域拆分并随路由懒加载，上调提示阈值
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('element-plus') || id.includes('@element-plus')) return 'element-plus'
          if (id.includes('@codemirror/lang-') || id.includes('language-data')) return 'codemirror-langs'
          if (id.includes('codemirror') || id.includes('@lezer') || id.includes('@lucide')) return 'codemirror'
          if (id.includes('md-editor-v3') || id.includes('markdown-it') || id.includes('@vavt') || id.includes('medium-zoom') || id.includes('/xss/') || id.includes('json5')) return 'md-editor'
          if (id.includes('@wangeditor')) return 'wang-editor'
          if (id.includes('vue') || id.includes('pinia') || id.includes('axios') || id.includes('dompurify')) return 'vue-vendor'
          return 'vendor'
        }
      }
    }
  },
  server: {
    port: 5173,       // 老师硬性要求：后台地址 5173
    strictPort: true, // 端口被占直接报错，不悄悄顺延，保证老师看到的地址确定
    host: '0.0.0.0',
    proxy: {
      '/springbootpkh49': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  },
  preview: {
    port: 5173,
    strictPort: true
  }
})
