import { Navigate, useLocation } from "react-router-dom";
import Dashboard from "./scenes/dashboard";
import Invoices from "./scenes/invoices";
import Form from "./scenes/form";
import Login from "./scenes/auth/Login";
import LandingPage from "./components/layout/landingpage.jsx";
import { Box } from "@mui/material";
import Sidebar from "./components/layout/Sidebar.jsx";
import Topbar from "./components/layout/Topbar.jsx";
import Logs from "./scenes/logs";
import Utilisateur from "./scenes/utilisateur";
// Composant pour les routes protégées
export const ProtectedRoute = ({ children }) => {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Composant pour les autres pages protégées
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

// Configuration des routes
export const routesConfig = (isSidebar, setIsSidebar) => [
  // Routes publiques
  {
    path: "/",
    element: <LandingPage />
  },
  {
    path: "/login",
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
    path: "/form",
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
  // Redirection pour les URLs inconnues (optionnel)
  {
    path: "*",
    element: <Navigate to="/" replace />
  }
];