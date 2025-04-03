import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/auth/Profile';
import Categories from './pages/category/Categories';
import CreateCategory from './pages/category/CreateCategory';
import EditCategory from './pages/category/EditCategory';
import EditLink from './pages/category/EditLink';
import CreateLink from './pages/category/CreateLink';
import LinksfromCategory from './pages/category/LinksfromCategory';
import Sidebar from './components/Sidebar';
import { useEffect, useState } from 'react';
import { supabase } from './services/supabaseClient';
import { Box } from '@mui/material';

export default function App() {
  const [session, setSession] = useState(undefined); // Inicialmente undefined

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  // Evitar renderizar hasta que la sesión se cargue
  if (session === undefined) {
    return null;
  }

  return (
    <Router>
      {session && <Sidebar />}

      <Box sx={{ marginLeft: session ? 10 : 0, padding: 2 }}>
        <Routes>
          {/* Rutas de autenticacion */}
          <Route path="/login" element={!session ? <Login onLogin={() => window.location.href = '/'} /> : <Navigate to="/" />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={session ? <Profile /> : <Navigate to="/login" />} />

          {/* Rutas de la aplicación */}
          <Route path="/" element={session ? <Dashboard /> : <Navigate to="/login" />} />

          {/* Categorias */}
          <Route path="/categories" element={session ? <Categories /> : <Navigate to="/login" />} />
          <Route path="/categories/create" element={session ? <CreateCategory /> : <Navigate to="/login" />} />
          <Route path="/categories/:id/edit" element={session ? <EditCategory /> : <Navigate to="/login" />} />

          {/* Enlaces */}
          <Route path="/categories/:id" element={session ? <LinksfromCategory /> : <Navigate to="/login" />} />
          <Route path="/categories/:id/create-link" element={session ? <CreateLink /> : <Navigate to="/login" />} />
          <Route path="/categories/:id/edit-link/:linkId" element={<EditLink />} />
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Box>
    </Router>
  );
}
