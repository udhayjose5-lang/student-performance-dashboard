import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  activeTab: string;
}

function Navbar({ activeTab }: NavbarProps) {
  const { user, logout } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);
  const getHeaderInfo = () => {
    switch (activeTab) {
      case "📊 Cohort Overview":
        return {
          title: "📊 Cohort Overview",
          subtitle: "Cohort Academic Performance and Predictive Indicators Dashboard — Real-time Analysis",
        };
      case "🎓 Student Deep-Dive":
        return {
          title: "🎓 Student Deep-Dive",
          subtitle: "Individual Profile Analytics, Strengths, and Recommended Academic Interventions",
        };
      case "🔮 Predictive AI Insights":
        return {
          title: "🔮 Predictive AI Insights",
          subtitle: "What-If Scenario Simulator and Machine Learning Performance Determinants",
        };
      case "⚙️ Data Management":
        return {
          title: "⚙️ Data Management",
          subtitle: "Cohort Student Roster, CSV Exporters, and Import Validators",
        };
      default:
        return {
          title: "🎓 EduMetrics AI Analytics",
          subtitle: "Academic Performance Analytics Suite",
        };
    }
  };

  const { title, subtitle } = getHeaderInfo();

  return (
    <div className="dashboard-header">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
        <div>
          <h1 className="header-title">{title}</h1>
          <div className="header-subtitle">{subtitle}</div>
        </div>
        
        {user && (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px 16px',
                backgroundColor: 'rgba(0, 242, 254, 0.1)',
                border: '1px solid rgba(0, 242, 254, 0.2)',
                borderRadius: '10px',
                color: '#00F2FE',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 242, 254, 0.15)';
                e.currentTarget.style.borderColor = 'rgba(0, 242, 254, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(0, 242, 254, 0.1)';
                e.currentTarget.style.borderColor = 'rgba(0, 242, 254, 0.2)';
              }}
            >
              <span style={{ fontSize: '1.2rem' }}>👤</span>
              <span>{user.name}</span>
              <span style={{ fontSize: '0.8rem', marginLeft: '4px' }}>▼</span>
            </button>

            {showDropdown && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '8px',
                  backgroundColor: 'rgba(17, 17, 21, 0.95)',
                  border: '1px solid rgba(0, 242, 254, 0.2)',
                  borderRadius: '10px',
                  minWidth: '200px',
                  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.4)',
                  zIndex: 1000,
                  backdropFilter: 'blur(15px)',
                }}
              >
                <div
                  style={{
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(0, 242, 254, 0.1)',
                    color: 'rgba(255, 255, 255, 0.7)',
                    fontSize: '12px',
                  }}
                >
                  <div style={{ fontWeight: 600, color: '#ffffff', marginBottom: '2px' }}>{user.name}</div>
                  <div style={{ fontSize: '11px', color: 'rgba(255, 255, 255, 0.5)' }}>{user.email}</div>
                </div>
                <button
                  onClick={() => {
                    logout();
                    setShowDropdown(false);
                  }}
                  style={{
                    width: '100%',
                    padding: '12px 16px',
                    backgroundColor: 'transparent',
                    border: 'none',
                    color: '#ef4444',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: 600,
                    textAlign: 'left',
                    transition: 'background-color 0.2s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Navbar;