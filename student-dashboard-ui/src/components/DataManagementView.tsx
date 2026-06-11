import { useState, useMemo } from "react";
import { type Student, processStudentData } from "../data/students";
import { InsightsGenerator } from "../utils/insights";
import Papa from "papaparse";

interface DataManagementViewProps {
  students: Student[];
  onDataLoaded: (newStudents: Student[]) => void;
  isCSVActive: boolean;
}

export default function DataManagementView({
  students,
  onDataLoaded,
  isCSVActive,
}: DataManagementViewProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Filter roster by name search
  const filteredRoster = useMemo(() => {
    return students.filter((s) =>
      s.Name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [students, searchQuery]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredRoster.length / itemsPerPage);
  const paginatedRoster = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredRoster.slice(start, start + itemsPerPage);
  }, [filteredRoster, currentPage]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to page 1 on search
  };

  // CSV Downloader
  const downloadCSV = () => {
    const csvContent = Papa.unparse(students);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "processed_student_roster.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Printable Executive Report Builder
  const printExecutiveReport = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      alert("Please allow popups to generate print reports.");
      return;
    }

    const totalStudents = students.length;
    const overallAvg = students.reduce((sum, s) => sum + s.Average, 0) / totalStudents;
    const avgAttendance = students.reduce((sum, s) => sum + s.Attendance, 0) / totalStudents;
    const riskStudents = students.filter((s) => s.Academic_Risk);
    const insights = InsightsGenerator.generateAllInsights(students);

    let topper = students[0];
    students.forEach((s) => {
      if (s.Average > topper.Average) topper = s;
    });

    const reportHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>EduMetrics AI - Executive Cohort Report</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
          body {
            font-family: 'Outfit', sans-serif;
            color: #1E293B;
            background-color: #FFFFFF;
            padding: 40px;
            margin: 0;
          }
          .header {
            border-bottom: 2px solid #00F2FE;
            padding-bottom: 20px;
            margin-bottom: 30px;
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .title { font-size: 24px; font-weight: 700; margin: 0; }
          .subtitle { font-size: 14px; color: #64748B; margin-top: 5px; }
          .timestamp { font-size: 12px; color: #94A3B8; text-align: right; }
          
          .kpi-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 20px;
            margin-bottom: 35px;
          }
          .kpi-card {
            border: 1px solid #E2E8F0;
            border-radius: 12px;
            padding: 15px 20px;
            background-color: #F8FAFC;
          }
          .kpi-title { font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 600; margin-bottom: 5px; }
          .kpi-value { font-size: 22px; font-weight: 700; color: #0F172A; }
          
          .section-title { font-size: 18px; font-weight: 600; border-bottom: 1px solid #E2E8F0; padding-bottom: 8px; margin-bottom: 15px; margin-top: 30px; }
          
          .insight-list { display: flex; flex-direction: column; gap: 10px; }
          .insight-item { padding: 10px 15px; border-left: 4px solid #3B82F6; background-color: #EFF6FF; border-radius: 4px; font-size: 14px; }
          .insight-item.warning { border-left-color: #EF4444; background-color: #FEF2F2; }
          .insight-item.success { border-left-color: #10B981; background-color: #ECFDF5; }
          .insight-cat { font-weight: 700; font-size: 11px; text-transform: uppercase; color: #64748B; margin-bottom: 2px; }

          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
          th { background-color: #F1F5F9; color: #475569; font-weight: 600; text-align: left; padding: 8px 12px; border-bottom: 1px solid #E2E8F0; }
          td { padding: 8px 12px; border-bottom: 1px solid #E2E8F0; }
          
          @media print {
            body { padding: 0; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="title">🎓 EduMetrics AI Executive Report</div>
            <div class="subtitle">Cohort Academic Performance and Risk Factors Audit</div>
          </div>
          <div class="timestamp">
            Date: ${new Date().toLocaleDateString()}<br>
            Time: ${new Date().toLocaleTimeString()}
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-title">Cohort Size</div>
            <div class="kpi-value">${totalStudents} Students</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-title">Average Score</div>
            <div class="kpi-value">${overallAvg.toFixed(1)}%</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-title">Cohort Topper</div>
            <div class="kpi-value">${topper.Name} (${topper.Average.toFixed(1)}%)</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-title">At Academic Risk</div>
            <div class="kpi-value">${riskStudents.length} Students (${((riskStudents.length / totalStudents) * 100).toFixed(1)}%)</div>
          </div>
        </div>

        <div class="section-title">Cohort AI Evaluative Insights</div>
        <div class="insight-list">
          ${insights.map(i => `
            <div class="insight-item ${i.type}">
              <div class="insight-cat">${i.category}</div>
              ${i.text.replace(/\*\*/g, "")}
            </div>
          `).join("")}
        </div>

        <div class="section-title">At-Risk Student Audit Roster</div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Grade</th>
              <th>Attendance</th>
              <th>Study Hours</th>
              <th>Average Score</th>
            </tr>
          </thead>
          <tbody>
            ${riskStudents.map(s => `
              <tr>
                <td>${s.Student_ID}</td>
                <td><strong>${s.Name}</strong></td>
                <td>${s.Grade_Level}</td>
                <td>${s.Attendance.toFixed(1)}%</td>
                <td>${s.Study_Hours}h/wk</td>
                <td><strong style="color: #EF4444">${s.Average.toFixed(1)}%</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
        
        <div style="margin-top: 40px; text-align: center;" class="no-print">
          <button onclick="window.print()" style="padding: 10px 24px; background-color: #00F2FE; border: none; border-radius: 6px; font-weight: 700; cursor: pointer;">
            🖨️ Print PDF Document
          </button>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(reportHTML);
    printWindow.document.close();
  };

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
          setCurrentPage(1);
        } catch (err) {
          alert("Failed to parse CSV: " + (err as Error).message);
        }
      },
    });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Search & Export Buttons Banner */}
      <div className="custom-card" style={{ marginBottom: 0 }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "between", alignItems: "center", gap: "1rem" }}>
          <div style={{ flex: 1, minWidth: "250px" }}>
            <label style={{ marginBottom: "6px" }}>Search Student by Name</label>
            <input
              type="text"
              placeholder="🔍 Type student name..."
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "20px", marginLeft: "auto" }}>
            <button onClick={downloadCSV} className="btn btn-secondary">
              📥 Export CSV Table
            </button>
            <button onClick={printExecutiveReport}>
              🖨️ Executive PDF Report
            </button>
          </div>
        </div>
      </div>

      {/* Roster & Exporter split */}
      <div style={{ display: "grid", gridTemplateColumns: "2.5fr 1fr", gap: "1.5rem" }}>
        {/* Left: Table Roster */}
        <div className="custom-card" style={{ marginBottom: 0, display: "flex", flexDirection: "column" }}>
          <h3>📋 Active Roster ({filteredRoster.length} students)</h3>

          <div style={{ flex: 1, overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Grade Level</th>
                  <th>Attendance</th>
                  <th>Study Hours</th>
                  <th>GPA Avg</th>
                  <th>Risk Status</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRoster.length > 0 ? (
                  paginatedRoster.map((s) => (
                    <tr key={s.Student_ID}>
                      <td>{s.Student_ID}</td>
                      <td style={{ fontWeight: 600 }}>{s.Name}</td>
                      <td>{s.Grade_Level}</td>
                      <td>{s.Attendance.toFixed(1)}%</td>
                      <td>{s.Study_Hours}h</td>
                      <td>{s.Average.toFixed(1)}%</td>
                      <td>
                        <span className={`badge ${s.Academic_Risk ? "badge-danger" : "badge-success"}`}>
                          {s.Academic_Risk ? "At Risk" : "Normal"}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "var(--text-secondary)" }}>
                      No students match search query.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "1.5rem", marginTop: "1.25rem" }}>
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="btn btn-secondary"
                style={{ padding: "6px 12px", fontSize: "0.85rem", opacity: currentPage === 1 ? 0.5 : 1 }}
              >
                Previous
              </button>
              <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="btn btn-secondary"
                style={{ padding: "6px 12px", fontSize: "0.85rem", opacity: currentPage === totalPages ? 0.5 : 1 }}
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Right: Upload Manager */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Uploader Card */}
          <div className="custom-card" style={{ marginBottom: 0 }}>
            <h3>📥 Import Dataset</h3>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
              Upload a custom CSV student roster. The system automatically validates headers and fills missing values.
            </p>

            <div
              style={{
                border: "2px dashed var(--border-color)",
                borderRadius: "12px",
                padding: "2rem 1rem",
                textAlign: "center",
                backgroundColor: "rgba(0, 0, 0, 0.2)",
                cursor: "pointer",
              }}
              onClick={() => document.getElementById("uploader-tab-file")?.click()}
            >
              <span style={{ fontSize: "2rem", display: "block", marginBottom: "8px" }}>📁</span>
              <span style={{ fontSize: "0.85rem", color: "var(--accent-cyan)", fontWeight: 600 }}>Click to select CSV file</span>
              <input
                type="file"
                accept=".csv"
                id="uploader-tab-file"
                style={{ display: "none" }}
                onChange={handleCSVUpload}
              />
            </div>

            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "1rem", display: "flex", flexDirection: "column", gap: "4px" }}>
              <span>✓ Matches fuzzy columns</span>
              <span>✓ Imputes null numbers with mean</span>
              <span>✓ Re-trains ML prediction models</span>
            </div>
          </div>

          {/* Info Card */}
          <div className="custom-card" style={{ marginBottom: 0, backgroundColor: "rgba(0, 242, 254, 0.02)" }}>
            <h3>ℹ️ Schema Requirements</h3>
            <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", display: "flex", flexDirection: "column", gap: "8px" }}>
              <span>The CSV must include:</span>
              <ul style={{ paddingLeft: "1.2rem", display: "flex", flexDirection: "column", gap: "2px" }}>
                <li>Name</li>
                <li>Grade Level</li>
                <li>Attendance (%)</li>
                <li>Study Hours</li>
                <li>Subject scores (Math, Science, English, History, Computer Science)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
