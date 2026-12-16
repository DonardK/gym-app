import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { Animated, DRAWINGS } from './drawings';
import './styles.css';

// dev only: /?gallery shows every drawing for review
const gallery = import.meta.env.DEV && location.search.includes('gallery');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {gallery
      ? <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{Object.keys(DRAWINGS).map((id) => <div key={id} style={{ fontSize: 12 }}><Animated id={id} size={130} fixed={0} /><Animated id={id} size={130} fixed={1} /><br />{id}</div>)}</div>
      : <App />}
  </StrictMode>,
);
