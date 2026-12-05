import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Box } from '@mui/material';
import { supabase } from './services/supabaseClient';
import { ProfileProvider } from './context/ProfileProvider';
import { DataProvider } from './context/DataProvider';
import Sidebar from './components/Sidebar';
import CommandPalette from './components/tools/CommandPalette';
import LoadingState from './components/ui/LoadingState';

// Autenticación
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const Profile = lazy(() => import('./pages/auth/Profile'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));

// Categorías
const Categories = lazy(() => import('./pages/category/Categories'));
const CreateCategory = lazy(() => import('./pages/category/CreateCategory'));
const EditCategory = lazy(() => import('./pages/category/EditCategory'));

// Links
const EditLink = lazy(() => import('./pages/category/EditLink'));
const CreateLink = lazy(() => import('./pages/category/CreateLink'));
const LinksfromCategory = lazy(() => import('./pages/category/LinksfromCategory'));

// Linkers
const Linkers = lazy(() => import('./pages/linkers/Linkers'));
const SharedLinkers = lazy(() => import('./pages/linkers/SharedLinkers'));
const CreateLinker = lazy(() => import('./pages/linkers/CreateLinker'));
const EditLinker = lazy(() => import('./pages/linkers/EditLinker'));
const ViewLinker = lazy(() => import('./pages/linkers/ViewLinker'));
const AcceptInvite = lazy(() => import('./pages/linkers/AcceptInvite'));
const QuickSave = lazy(() => import('./pages/tools/QuickSave'));

// Páginas públicas
const Landing = lazy(() => import('./pages/public/Landing'));
const DataPolicy = lazy(() => import('./pages/public/DataPolicy'));
const TermsOfService = lazy(() => import('./pages/public/TermsOfService'));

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
        <Suspense
          fallback={
            <div className="container py-5">
              <LoadingState count={2} />
            </div>
          }
        >
          <Routes>
            {/* Vista pública de linkers (sin auth, sin sidebar) */}
            <Route path="/l/:slug" element={<ViewLinker />} />
            <Route path="/privacy" element={<DataPolicy />} />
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
            <Route path="/categories/:id/edit-link/:linkId" element={session ? <EditLink /> : <Navigate to="/login" />} />

            {/* Linkers */}
            <Route path="/linkers" element={session ? <Linkers /> : <Navigate to="/login" />} />
            <Route path="/shared-linkers" element={session ? <SharedLinkers /> : <Navigate to="/login" />} />
            <Route path="/linkers/create" element={session ? <CreateLinker /> : <Navigate to="/login" />} />
            <Route path="/linkers/:id/edit" element={session ? <EditLinker /> : <Navigate to="/login" />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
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
