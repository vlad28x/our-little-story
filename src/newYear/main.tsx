import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './newYear.css';
import { NewYearApp } from './NewYearApp';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <StrictMode>
      <NewYearApp />
    </StrictMode>,
  );
}
