import React, {useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import 'lenis/dist/lenis.css';
import './theme.css';
import './styles.css';

function ReadyApp() {
  useEffect(() => { document.dispatchEvent(new Event('offworld:ready')); }, []);
  return <App/>;
}

export function mountApp() {
  createRoot(document.getElementById('root')).render(<ReadyApp/>);
}
