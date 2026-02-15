import { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import { BottomDock } from './BottomDock';

interface MainLayoutProps {
  children: ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 pb-24 lg:pb-0">
        {children}
      </main>
      <BottomDock />
      <Footer />
    </div>
  );
};
