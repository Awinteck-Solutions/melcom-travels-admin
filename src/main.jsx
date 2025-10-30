import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { MantineProvider } from '@mantine/core'
import { Notifications } from '@mantine/notifications';
import { SearchProvider } from './context';

createRoot(document.getElementById('root')).render(
  // remove strict mode
  <StrictMode>
    <SearchProvider>
      <MantineProvider withGlobalStyles withNormalizeCSS>
        <Notifications/>
        <App />
      </MantineProvider>
    </SearchProvider>
  </StrictMode>,
)
