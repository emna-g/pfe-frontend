import { Box, Button, useTheme } from "@mui/material";
import { tokens } from "../../config/theme";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import SimpleAITest from "../../services/api/api_ia";


const Dashboard = () => {
  const theme = useTheme();
  const colors = tokens(theme.palette.mode);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        minHeight: 0,
        flex: 1,
        background: '#fff',
        overflow: 'hidden'
      }}
    >
      {/* Header */}
      <div style={{
        zIndex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 16px',
        background: '#f8fafc',
        borderBottom: '1px solid #e5e7eb',
        flexShrink: 0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 12, height: 12, background: '#22c55e', borderRadius: '50%' }}></div>
          <h2 style={{ fontSize: 18, fontWeight: 600, color: '#1e293b', margin: 0 }}>Dashboard Analytics</h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={handleRefresh}
            style={{ padding: 8, color: '#475569', background: 'none', border: 'none', borderRadius: 6, cursor: 'pointer' }}
            title="Actualiser"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
          <button
            onClick={openInNewTab}
            style={{ padding: 8, color: '#475569', background: 'none', border: 'none', borderRadius: 6, cursor: 'pointer' }}
            title="Ouvrir dans un nouvel onglet"
          >
            <ExternalLink className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Dashboard */}
      <div style={{ flex: 1, position: 'relative', minHeight: 0 }}>
        {isLoading && (
          <div style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(255,255,255,0.75)',
            zIndex: 2
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p style={{ fontSize: 14, color: '#64748b' }}>Chargement du dashboard...</p>
            </div>
          </div>
        )}
        <iframe
          id="dashboard-iframe"
          src={dashboardUrl}
          style={{
            width: '100%',
            height: '100%',
            border: 0,
            display: 'block'
          }}
          title="Kibana Dashboard"
          onLoad={handleIframeLoad}
        />
      </div>
    </div>
  );
};

export default Dashboard;