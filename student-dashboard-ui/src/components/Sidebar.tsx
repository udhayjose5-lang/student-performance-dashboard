import { useState } from "react";
import Papa from "papaparse";
import { type Student, processStudentData } from "../data/students";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onDataLoaded: (newStudents: Student[]) => void;
  isCSVActive: boolean;
  accuracy: number | null;
  r2: number | null;
}

function Sidebar({
  activeTab,
  setActiveTab,
  onDataLoaded,
  isCSVActive,
  accuracy,
  r2,
}: SidebarProps) {
  const [isHovered, setIsHovered] = useState(false);

  const menuItems = [
    { id: "📊 Cohort Overview", label: "Cohort Overview", icon: "📊" },
    { id: "🎓 Student Deep-Dive", label: "Student Deep-Dive", icon: "🎓" },
    { id: "🔮 Predictive AI Insights", label: "Predictive AI Insights", icon: "🔮" },
    { id: "⚙️ Data Management", label: "Data Management", icon: "⚙️" },
  ];

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (result) => {
        try {
          const parsed = processStudentData(result.data);
          onDataLoaded(parsed);
        } catch (err) {
          alert("Failed to parse CSV: " + (err as Error).message);
        }
      },
    });
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        width: isHovered ? "280px" : "75px",
        minWidth: isHovered ? "280px" : "75px",
        maxWidth: isHovered ? "280px" : "75px",
        backgroundColor: "rgba(17, 17, 21, 0.98)",
        backdropFilter: "blur(15px)",
        borderRight: isHovered
          ? "1px solid rgba(0, 242, 254, 0.2)"
          : "1px solid rgba(255, 255, 255, 0.05)",
        color: "white",
        height: "100vh",
        position: "sticky",
        top: 0,
        zIndex: 9999,
        padding: "24px 12px",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.35s cubic-bezier(0.25, 0.8, 0.25, 1), border-color 0.3s ease, box-shadow 0.35s ease",
        boxShadow: isHovered
          ? "10px 0px 40px rgba(0, 0, 0, 0.6), 5px 0px 20px rgba(0, 242, 254, 0.1)"
          : "none",
        overflowX: "hidden",
      }}
    >
      {/* Brand Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          marginBottom: "24px",
          paddingLeft: "8px",
          whiteSpace: "nowrap",
          height: "40px",
        }}
      >
        <span style={{ fontSize: "1.8rem" }}>🎓</span>
        <div
          style={{
            opacity: isHovered ? 1 : 0,
            transition: "opacity 0.2s ease",
            display: "flex",
            flexDirection: "column",
          }}
        >
          <span style={{ fontWeight: 700, fontSize: "1.05rem", color: "#FFFFFF" }}>
            EduMetrics AI
          </span>
          <span style={{ fontSize: "0.75rem", color: "rgba(255, 255, 255, 0.5)", marginTop: "-2px" }}>
            SaaS Analytics Suite
          </span>
        </div>
      </div>

      <hr style={{ borderColor: "rgba(255, 255, 255, 0.08)", marginBottom: "20px" }} />

      {/* Navigation Menu */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px", flex: 1 }}>
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "14px",
                width: "100%",
                padding: "12px 14px",
                borderRadius: "10px",
                border: isActive
                  ? "1px solid rgba(0, 242, 254, 0.25)"
                  : "1px solid transparent",
                backgroundColor: isActive
                  ? "rgba(0, 242, 254, 0.1)"
                  : "transparent",
                color: isActive ? "#00F2FE" : "#E2E8F0",
                cursor: "pointer",
                textAlign: "left",
                outline: "none",
                boxShadow: "none",
                transition: "all 0.2s ease",
                whiteSpace: "nowrap",
              }}
            >
              <span style={{ fontSize: "1.25rem", display: "inline-block" }}>
                {item.icon}
              </span>
              <span
                style={{
                  opacity: isHovered ? 1 : 0,
                  transition: "opacity 0.2s ease",
                  fontSize: "0.95rem",
                  fontWeight: isActive ? 600 : 500,
                }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Bottom Settings & Info */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          opacity: isHovered ? 1 : 0,
          pointerEvents: isHovered ? "auto" : "none",
          transition: "opacity 0.2s ease",
          padding: "8px",
          minWidth: "220px",
        }}
      >
        <hr style={{ borderColor: "rgba(255, 255, 255, 0.08)" }} />

        {/* Dataset Source */}
        <div>
          <h4 style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "#94A3B8", letterSpacing: "0.05em", marginBottom: "4px" }}>
            Active Dataset Source
          </h4>
          <div
            style={{
              fontSize: "0.8rem",
              padding: "6px 10px",
              borderRadius: "6px",
              backgroundColor: isCSVActive ? "rgba(16, 185, 129, 0.1)" : "rgba(59, 130, 246, 0.1)",
              border: isCSVActive ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(59, 130, 246, 0.2)",
              color: isCSVActive ? "#10B981" : "#3B82F6",
            }}
          >
            {isCSVActive ? "✅ File active & validated" : "ℹ️ Using default cohort data"}
          </div>
        </div>

        {/* File Upload in Sidebar */}
        <div>
          <h4 style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "#94A3B8", letterSpacing: "0.05em", marginBottom: "6px" }}>
            Upload Dataset (CSV)
          </h4>
          <input
            type="file"
            accept=".csv"
            onChange={handleCSVUpload}
            id="sidebar-file-upload"
            style={{ display: "none" }}
          />
          <label
            htmlFor="sidebar-file-upload"
            className="btn btn-secondary"
            style={{
              display: "block",
              textAlign: "center",
              cursor: "pointer",
              padding: "8px",
              fontSize: "0.85rem",
              marginBottom: 0,
              width: "100%",
            }}
          >
            📁 Select CSV File
          </label>
        </div>

        {/* Predictive AI Status */}
        {accuracy !== null && r2 !== null && (
          <div>
            <h4 style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "#94A3B8", letterSpacing: "0.05em", marginBottom: "4px" }}>
              🔮 ML Predictive Core
            </h4>
            <div style={{ fontSize: "0.75rem", color: "rgba(255, 255, 255, 0.7)", display: "flex", flexDirection: "column", gap: "2px" }}>
              <span>🧠 Accuracy: <strong style={{ color: "#10B981" }}>{accuracy}%</strong></span>
              <span>📈 Grade R² Score: <strong style={{ color: "#00F2FE" }}>{r2}</strong></span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Fixed minor syntax typo (replacing tag closing correctly)
const correctSidebar = Sidebar;
export default correctSidebar;