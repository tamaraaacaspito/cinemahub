import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// El plugin habilita la transformación de JSX de React durante el desarrollo y la compilación.
export default defineConfig({
  plugins: [react()],
})
