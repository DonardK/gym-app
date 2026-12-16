import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { installPrompt } from './screens/Other';
import { unlockAudio } from './ui';
import './styles.css';

// iPhone only allows sound after a tap: unlock audio on every tap
document.addEventListener('click', unlockAudio, { capture: true });
document.addEventListener('touchend', unlockAudio, { capture: true });
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt.event = e; });

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
