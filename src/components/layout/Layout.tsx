import React from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex min-h-screen flex-col bg-background">
    <a
      href="#noi-dung-chinh"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary-600 focus:px-4 focus:py-2 focus:text-white"
    >
      Bỏ qua, tới nội dung chính
    </a>
    <Header />
    <main id="noi-dung-chinh" className="flex-1">
      {children}
    </main>
    <Footer />
  </div>
);
