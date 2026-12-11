import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './AuthGate';
import {AtualizacaoDisponivel} from './AtualizacaoDisponivel';
import './styles.css';
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><AtualizacaoDisponivel/><App/></React.StrictMode>);
