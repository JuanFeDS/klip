import { useState, useEffect } from 'react';
import Home from './pages/Home';
import Login from './components/Login';
import { useAuth } from './hooks/useAuth';

function App() {
  const [theme, setTheme] = useState(() => (
    localStorage.getItem('klip-theme')
      ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
  ));
  const { user, loading, signIn, signOut } = useAuth();

  useEffect(() => {
    document.documentElement.dataset.tema = theme === 'dark' ? 'oscuro' : 'claro';
    localStorage.setItem('klip-theme', theme);
  }, [theme]);

  if (loading) return <div className="centro"><p>Cargando…</p></div>;
  if (!user) return <Login onSignIn={signIn} />;
  return (
    <Home
      key={user.id}
      user={user}
      onSignOut={signOut}
      onTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    />
  );
}

export default App;
