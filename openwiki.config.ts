import { defineConfig } from 'openwiki';

export default defineConfig({
  title: 'Casa Maiz Mobile QA',
  description: 'Senior QA Engineer Technical Assessment — Mobile Testing Strategy & Implementation',
  
  // Input & output
  docsDir: './docs',
  outputDir: './docs-site',
  
  // Navigation
  nav: [
    { label: 'QA Index', link: '/' },
    { label: 'Challenge', link: '/00-challenge' },
    { label: 'Contracts', link: '/01-contracts' },
    { label: 'Conventions', link: '/02-conventions' },
    { label: 'Gates', link: '/03-gates' },
    { label: 'Risk Model', link: '/04-risk-model' },
    { label: 'Architecture', link: '/05-architecture' },
    { label: 'Fixtures', link: '/06-fixtures' },
    { label: 'DoD', link: '/07-dod' },
    { label: 'Phases', link: '/08-phases' },
    { label: 'Defects', link: '/defects/' },
  ],
  
  // Search
  search: {
    enabled: true,
    provider: 'local',
  },
  
  // Theme & appearance
  theme: 'default',
  logo: null,
  
  // Markdown rendering
  markdown: {
    lineNumbers: true,
    linkify: true,
  },
  
  // Site metadata
  lang: 'en',
  lastUpdated: true,
  editLink: false,
  
  // Social & external
  socialLinks: [
    { icon: 'github', link: 'https://github.com/willkwolf/payload-mobile-consumer' },
  ],
  
  // Footer
  footer: {
    message: 'Senior QA Engineer Technical Assessment — Casa Maiz Mobile Testing',
    copyright: 'Camilo Artunduaga, 2026',
  },
});
