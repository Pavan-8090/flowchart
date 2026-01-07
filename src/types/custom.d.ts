// Quick module declarations to allow importing CSS and legacy JS files
declare module '*.css';
declare module '*.scss';
declare module '*.svg';
declare module '*.png';
declare module '*.jpg';
declare module '*.jpeg';
declare module '*.gif';
declare module '*.module.css';
declare module '*.module.scss';
declare module '*.js';

// Fallback - treat any module as 'any' to silence legacy import type errors during migration
declare module '*';

// Add any specific legacy modules here if needed
