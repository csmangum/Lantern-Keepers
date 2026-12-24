import './ui/styles.css';
import { mountApp } from './ui/index.js';

const root = document.getElementById('app');
if (root) mountApp(root);
