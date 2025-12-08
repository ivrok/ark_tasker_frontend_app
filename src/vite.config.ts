import path from 'path'
import { defineConfig, loadEnv } from 'vite'
import type { UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { URL } from 'url'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

export default ({ mode }: { mode: string }): UserConfig => {
  const rootDir = path.resolve(__dirname, '..')
  const env = loadEnv(mode, rootDir, '')
  
  const requiredEnvVariables = [
    'VITE_TASKER_WEB_APP_URL',
    'VITE_TASKER_API_URL',
  ]

  for (const envVariable of requiredEnvVariables) {
    if (!env[envVariable]) {
      console.error(`${envVariable} must be set in the environment variables`);
      process.exit(1);
    }
  }

  process.env = { ...process.env, ...env }

  const appAddress = new URL(env.VITE_TASKER_WEB_APP_URL)
  const apiUrl = new URL(env.VITE_TASKER_API_URL)

  return defineConfig({
    root: __dirname,
    envDir: rootDir, 
    publicDir: path.resolve(__dirname, '../public'),
    define: {
      'import.meta.env.VITE_TASKER_WEB_APP_DOMAIN': JSON.stringify(appAddress.toString()),
      'import.meta.env.VITE_TASKER_API_URL': JSON.stringify(apiUrl.toString()),
    },
    server: {
      host: appAddress.hostname,
      port: appAddress.port,
      strictPort: true,
      allowedHosts: [
        appAddress.hostname,
        'localhost', 
        '192.168.1.100'
      ]
    },
    css: {
      devSourcemap: true,
    },
    build: {
      outDir: path.resolve(__dirname, '../dist'),
      emptyOutDir: true,
      rollupOptions: {
        input: path.resolve(__dirname, './index.html'),
      },
    },
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  })
}
