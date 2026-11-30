import { Outlet } from 'react-router-dom';

interface LayoutProps {
  title: string;
}

export default function Layout({ title }: LayoutProps) {
  return (
    <div className="app-layout">
      <header className="app-header">
        <h1>{title}</h1>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
