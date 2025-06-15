import { Navigate, useLocation } from "react-router-dom";
import { Box } from "@mui/material";

// Layout
import Sidebar from "../components/layout/Sidebar.jsx";
import Topbar from "../components/layout/Topbar.jsx";

// Pages publiques
import Login from "../scenes/auth/Login.jsx";

// Pages protégées
import Dashboard from "../scenes/dashboard/index.jsx";
import AlertsDataGrid from "../scenes/alert/components/Alerts.js";
import SiteForm from "../scenes/indexes/SiteForm.jsx";
import ListIndexes from "../scenes/indexes/ListIndexes.jsx";

import Logs from "../scenes/logs/index.jsx";
import Utilisateur from "../scenes/utilisateur/components/Users.jsx";
import AlertRulesDataGrid from "../scenes/rules/components/AlertRulesDataGrid.jsx";
import AlertRuleForm from "../scenes/rules/components/AlertRuleForm.jsx";
import UserForm from "../scenes/utilisateur/components/UserForm.jsx";

// 🔐 Route de base : vérifier que l'utilisateur est connecté
export const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// 🔐 Route avec contrôle de rôle
export const RoleProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("token");
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  try {
    const decoded = JSON.parse(atob(token.split('.')[1]));
    const userRole = decoded.role;

    if (!allowedRoles.includes(userRole)) {
      return <Navigate to="/dashboard" replace />; // simple redirection discrète
    }

    return children;
  } catch {
    return <Navigate to="/login" replace />;
  }
};

// 💻 Layout des pages privées (Sidebar + Topbar + contenu)
export const ProtectedPageLayout = ({ isSidebar, setIsSidebar, component: Component }) => {
  return (
    <>
      <Sidebar isSidebar={isSidebar} />
      <main className="content" style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        minHeight: 0,
        flex: 1,
        overflow: 'hidden' // pas de scroll ici
      }}>
        <Topbar setIsSidebar={setIsSidebar} />
        <Box
          sx={{
            p: 2,
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto' // scroll ici !
          }}
        >
          <Component />
        </Box>
      </main>
    </>
  );
};

// 📌 Configuration complète des routes
export const routesConfig = (isSidebar, setIsSidebar) => [
  // Page de connexion
  {
    path: "/",
    element: <Login />
  },

  // Dashboard (tous rôles)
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

  // Alertes (admin uniquement)
  {
    path: "/alert-rules",
    element: (
      <RoleProtectedRoute allowedRoles={["admin"]}>
        <ProtectedPageLayout
          isSidebar={isSidebar}
          setIsSidebar={setIsSidebar}
          component={AlertRulesDataGrid}
        />
      </RoleProtectedRoute>
    )
  },
  {
    path: "/alert-rules/add",
    element: (
      <RoleProtectedRoute allowedRoles={["admin"]}>
        <ProtectedPageLayout
          isSidebar={isSidebar}
          setIsSidebar={setIsSidebar}
          component={AlertRuleForm}
        />
      </RoleProtectedRoute>
    )
  },


  // Utilisateur (admin uniquement)
  {
    path: "/listindexes",
    element: (
      <RoleProtectedRoute allowedRoles={["admin"]}>
        <ProtectedPageLayout
          isSidebar={isSidebar}
          setIsSidebar={setIsSidebar}
          component={ListIndexes}
        />
      </RoleProtectedRoute>
    )
  },
  {
    path: "/utilisateur",
    element: (
      <RoleProtectedRoute allowedRoles={["admin"]}>
        <ProtectedPageLayout
          isSidebar={isSidebar}
          setIsSidebar={setIsSidebar}
          component={Utilisateur}
        />
      </RoleProtectedRoute>
    )
  },
  {
    path: "/userform",
    element: (
      <RoleProtectedRoute allowedRoles={["admin"]}>
        <ProtectedPageLayout
          isSidebar={isSidebar}
          setIsSidebar={setIsSidebar}
          component={UserForm}
        />
      </RoleProtectedRoute>
    )
  },
  {
    path: "/SiteForm", 
    element: (
      <RoleProtectedRoute allowedRoles={["admin"]}>
        <ProtectedPageLayout
          isSidebar={isSidebar}
          setIsSidebar={setIsSidebar}
          component={SiteForm}
        />
      </RoleProtectedRoute>
    )
  },

  // Logs (admin + agent)
  {
    path: "/logs",
    element: (
      <RoleProtectedRoute allowedRoles={["admin", "agent"]}>
        <ProtectedPageLayout
          isSidebar={isSidebar}
          setIsSidebar={setIsSidebar}
          component={Logs}
        />
      </RoleProtectedRoute>
    )
  },

  {
    path: "/siteform",
    element: (
      <RoleProtectedRoute allowedRoles={["admin"]}>
        <ProtectedPageLayout
          isSidebar={isSidebar}
          setIsSidebar={setIsSidebar}
          component={SiteForm}
        />
      </RoleProtectedRoute>
    )
  },

  // Factures (admin + agent)
  {
    path: "/alerts",
    element: (
      <RoleProtectedRoute allowedRoles={["admin", "agent"]}>
        <ProtectedPageLayout
          isSidebar={isSidebar}
          setIsSidebar={setIsSidebar}
          component={AlertsDataGrid}
        />
      </RoleProtectedRoute>
    )
  },

  // Redirection fallback
  {
    path: "*",
    element: <Navigate to="/" replace />
  }
];
