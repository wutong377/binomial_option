import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

console.log('Main.tsx: React-App imports loaded.');

try {
    console.log('Main.tsx: App module imported:', App);
    const rootElement = document.getElementById('root');
    if (!rootElement) throw new Error('Root element not found');

    createRoot(rootElement).render(
        <StrictMode>
            <App />
        </StrictMode>
    );
    console.log('Main.tsx: Rendered <App />');
} catch (e) {
    console.error('Main.tsx: Error mounting application:', e);
}
