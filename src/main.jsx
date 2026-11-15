import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import 'lenis/dist/lenis.css';
import './theme.css';
import './styles.css';

createRoot(document.getElementById('root')).render(<App/>);
