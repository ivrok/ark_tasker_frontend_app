/**
 * Конфигурация переменных окружения
 * В .env файле используйте префикс VITE_ (требование Vite)
 * Здесь мы экспортируем их с понятными именами
 */

export const TASKER_API_URL = import.meta.env.VITE_TASKER_API_URL

if (!TASKER_API_URL) {
  console.error('TASKER_API_URL is not defined! Please set VITE_TASKER_API_URL in .env file')
}
