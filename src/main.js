import './ui/styles.css';
import { installPlatform } from './platform/index.js';
import { mountApp } from './ui/index.js';

installPlatform();

const root = document.getElementById('app');
if (root) mountApp(root);
