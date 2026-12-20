import { BriefcaseBusiness, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/"><span className="brand-mark"><BriefcaseBusiness size={19} /></span><span>Aman's <span className="brand-accent">JobTracker</span></span></a>
        <div className="topbar-right">
          <span className="user-chip"><UserRound size={15} /> {user?.name}</span>
          <button className="icon-button" onClick={logout} title="Log out" aria-label="Log out"><LogOut size={18} /></button>
        </div>  
      </header>
      <main className="main-content">{children}</main>
      <footer className="footer">A clearer view of your next opportunity.</footer>
    </div>
  );
}
