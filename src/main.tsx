import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Provider as ReduxProvider } from 'react-redux'
import { Provider as JotaiProvider } from 'jotai'
import { QueryClientProvider } from '@tanstack/react-query'

import App from './App'
import { logout, initializeAuth } from './auth/slice'
import { setUnauthorizedHandler } from './auth/tokenManager'
import { queryClient } from './api/queryClient'
import { store } from './store'

import './styles/index.css'

const container = document.getElementById('app')

if (!container) {
  throw new Error('Root element #app not found in document')
}

setUnauthorizedHandler(() => {
  store.dispatch(logout())
})

// Инициализируем auth состояние из storage при загрузке
store.dispatch(initializeAuth())

const root = ReactDOM.createRoot(container)

root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ReduxProvider store={store}>
        <JotaiProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </JotaiProvider>
      </ReduxProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
