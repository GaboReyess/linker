import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
// Autenticacion
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Profile from './pages/auth/Profile';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword'; 

//Categorias
import Categories from './pages/category/Categories';
import CreateCategory from './pages/category/CreateCategory';
import EditCategory from './pages/category/EditCategory';

//Links
import EditLink from './pages/category/EditLink';
import CreateLink from './pages/category/CreateLink';
import LinksfromCategory from './pages/category/LinksfromCategory';

//Linkers
import Linkers from './pages/linkers/Linkers';
import SharedLinkers from './pages/linkers/SharedLinkers';
import CreateLinker from './pages/linkers/CreateLinker';
import EditLinker from './pages/linkers/EditLinker';
import ViewLinker from './pages/linkers/ViewLinker';
import AcceptInvite from './pages/linkers/AcceptInvite';
import QuickSave from './pages/tools/QuickSave';
import Landing from './pages/public/Landing';
import PrivacyPolicy from './pages/public/PrivacyPolicy';
import TermsOfService from './pages/public/TermsOfService';

//Navegacion
import Sidebar from './components/Sidebar';
import CommandPalette from './components/tools/CommandPalette';
import { useEffect, useState } from 'react';
import { supabase } from './services/supabaseClient';
import { Box } from '@mui/material';
import { ProfileProvider } from './context/ProfileProvider';
import { DataProvider } from './context/DataProvider';

function AppContent({ session }) {
  const location = useLocation();
  const isPublicView =
    location.pathname.startsWith('/l/') ||
    location.pathname === '/privacy' ||
    location.pathname === '/terms' ||
    (!session && location.pathname === '/');
  const isAuthPage = ['/login', '/register', '/forgotpassword', '/resetpassword', '/quick-save', '/privacy', '/terms'].includes(location.pathname);
  const showSidebar = Boolean(session && !isPublicView && !isAuthPage);

  return (
    <>
      {showSidebar && <Sidebar />}
      {showSidebar && <CommandPalette />}

      <Box
        sx={{
          marginLeft: { xs: 0, md: showSidebar ? "80px" : 0 },
          paddingTop: {
            xs: isPublicView ? 0 : showSidebar ? "74px" : 2,
            md: isPublicView ? 0 : 2,
          },
          paddingX: isPublicView ? 0 : { xs: 1.5, sm: 2, md: 3 },
          paddingBottom: isPublicView ? 0 : 3,
          transition: "margin-left var(--duration-normal) var(--ease-smooth)",
        }}
      >
        <Routes>
          {/* Vista pública de linkers (sin auth, sin sidebar) */}
          <Route path="/l/:slug" element={<ViewLinker />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/invite/:token" element={<AcceptInvite session={session} />} />
          <Route path="/quick-save" element={<QuickSave session={session} />} />

          {/* Rutas de autenticacion */}
          <Route path="/login" element={!session ? <Login /> : <Navigate to="/categories" replace />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={session ? <Profile /> : <Navigate to="/login" />} />
          <Route path="/forgotpassword" element={<ForgotPassword />} />
          <Route path="/resetpassword" element={<ResetPassword />} />

          {/* Rutas de la aplicación */}
          <Route path="/" element={session ? <Navigate to="/categories" replace /> : <Landing />} />

          {/* Categorias */}
          <Route path="/categories" element={session ? <Categories /> : <Navigate to="/login" />} />
          <Route path="/categories/create" element={session ? <CreateCategory /> : <Navigate to="/login" />} />
          <Route path="/categories/:id/edit" element={session ? <EditCategory /> : <Navigate to="/login" />} />

          {/* Links */}
          <Route path="/categories/:id" element={session ? <LinksfromCategory /> : <Navigate to="/login" />} />
          <Route path="/categories/:id/create-link" element={session ? <CreateLink /> : <Navigate to="/login" />} />
          <Route path="/categories/:id/edit-link/:linkId" element={<EditLink />} />
          
          {/* Linkers */}
          <Route path="/linkers" element={session ? <Linkers /> : <Navigate to="/login" />} />
          <Route path="/shared-linkers" element={session ? <SharedLinkers /> : <Navigate to="/login" />} />
          <Route path="/linkers/create" element={session ? <CreateLinker /> : <Navigate to="/login" />} />
          <Route path="/linkers/:id/edit" element={session ? <EditLinker /> : <Navigate to="/login" />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);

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

  if (session === undefined) {
    return null;
  }

  return (
    <ProfileProvider session={session}>
      <DataProvider session={session}>
      <Router>
      <AppContent session={session} />
    </Router>
      </DataProvider>
    </ProfileProvider>
  );
}
