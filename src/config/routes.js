import { Navigate, useLocation } from "react-router-dom";
import Dashboard from "../scenes/dashboard/index.jsx";
import Invoices from "../scenes/invoices/index.jsx";
import Form from "../scenes/utilisateur/components/UserForm.jsx";
import Login from "../scenes/auth/Login.jsx";
import SiteForm from "../scenes/logs/gestion/siteform.jsx";
import Listlog from "../scenes/logs/gestion/listlog.jsx";
import { Box } from "@mui/material";
import Sidebar from "../components/layout/Sidebar.jsx";
import Topbar from "../components/layout/Topbar.jsx";
import Logs from "../scenes/logs/index.jsx";
import Utilisateur from "../scenes/utilisateur/components/Users.jsx";
// Composant pour les routes protégées(verifier si qq un est authéntifié)
export const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Composant pour les autres pages protégées+affichage principal
export const ProtectedPageLayout = ({ isSidebar, setIsSidebar, component: Component }) => {
  return (
    <>
      <Sidebar isSidebar={isSidebar} />
      <main className="content">
        <Topbar setIsSidebar={setIsSidebar} />
        <Box sx={{ p: 2 }}>
          <Component />
        </Box>
      </main>
    </>
  );
};

// Configuration des routes(les components qui s'envoient à routesConfig)
export const routesConfig = (isSidebar, setIsSidebar) => [
  // Routes publiques
  {
    path: "/",
    element: <Login />
  },
  
  
  // Routes protégées
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <ProtectedPageLayout 
          isSidebar={isSidebar} 
          setIsSidebar={setIsSidebar}
          component={Dashboard}
        />
      </ProtectedRoute>
    )
  },
  {
    path: "/utilisateur",
    element: (
      <ProtectedRoute>
        <ProtectedPageLayout 
          isSidebar={isSidebar} 
          setIsSidebar={setIsSidebar}
          component={Utilisateur}
        />
      </ProtectedRoute>
    )
  },
  {
    path: "/logs",
    element: (
      <ProtectedRoute>
        <ProtectedPageLayout 
          isSidebar={isSidebar} 
          setIsSidebar={setIsSidebar}
          component={Logs}
        />
      </ProtectedRoute>
    )
  },
  {
    path: "/invoices",
    element: (
      <ProtectedRoute>
        <ProtectedPageLayout 
          isSidebar={isSidebar} 
          setIsSidebar={setIsSidebar}
          component={Invoices}
        />
      </ProtectedRoute>
    )
  },
  {
    path: "/userform",
    element: (
      <ProtectedRoute>
        <ProtectedPageLayout 
          isSidebar={isSidebar} 
          setIsSidebar={setIsSidebar}
          component={Form}
        />
      </ProtectedRoute>
    )
  },
  {
    path: "/Users",
    element: (
      <ProtectedRoute>
        <ProtectedPageLayout 
          isSidebar={isSidebar} 
          setIsSidebar={setIsSidebar}
          component={Utilisateur}
        />
      </ProtectedRoute>
    )
  },
  {
    path: "/siteform",
    element: (
      <ProtectedRoute>
        <ProtectedPageLayout 
          isSidebar={isSidebar} 
          setIsSidebar={setIsSidebar}
          component={SiteForm}
        />
      </ProtectedRoute>
    )
  },
  {
    path: "/listlog",
    element: (
      <ProtectedRoute>
        <ProtectedPageLayout 
          isSidebar={isSidebar} 
          setIsSidebar={setIsSidebar}
          component={Listlog}
        />
      </ProtectedRoute>
    )
  },
  // Redirection pour les URLs inconnues (optionnel)
  {
    path: "*",
    element: <Navigate to="/" replace />
  }
];