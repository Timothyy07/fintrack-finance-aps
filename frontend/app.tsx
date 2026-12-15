import type { ComponentType, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import './app.css';

type InertiaPage = ComponentType & {
  layout?: (page: ReactNode) => ReactNode;
};

type PageModule = { default: InertiaPage };
const pages = import.meta.glob<PageModule>('./pages/**/*.tsx', { eager: true });

createInertiaApp({
  title: (title) => `${title} · Fintrack Finance Aps`,
  resolve: (name) => {
    const page = pages[`./pages/${name}.tsx`];

    if (!page) {
      throw new Error(`Halaman Inertia "${name}" tidak ditemukan.`);
    }

    page.default.layout = page.default.layout ?? ((content) => <AppLayout>{content}</AppLayout>);
    return page;
  },
  setup({ el, App, props }) {
    createRoot(el).render(<App {...props} />);
  },
  progress: { color: '#cc9166' },
});
