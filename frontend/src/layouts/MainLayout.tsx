import React from 'react';
import { Outlet } from 'react-router-dom';
import { Footer } from '../components/common/Footer';
import { Navbar } from '../components/common/Navbar';

export const MainLayout: React.FC = () => (
  <div className="min-h-screen flex flex-col bg-offwhite">
    <Navbar />
    <main className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);
