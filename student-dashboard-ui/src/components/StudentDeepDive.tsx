import { useState, useMemo } from "react";
import { type Student } from "../data/students";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

interface StudentDeepDiveProps {
  students: Student[];
}

export default function StudentDeepDive({ students }: StudentDeepDiveProps) {
  // Sort students alphabetically for search dropdown
  const sortedStudentsList = useMemo(() => {
    return [...students].sort((a, b) => a.Name.localeCompare(b.Name));
  }, [students]);

  // Selected Student state (default to first student in sorted list)
  const [selectedStudentName, setSelectedStudentName] = useState(
    sortedStudentsList[0]?.Name || ""
  );

  // Get active student object
  const student = useMemo(() => {
    return students.find((s) => s.Name === selectedStudentName) || sortedStudentsList[0];
  }, [students, selectedStudentName, sortedStudentsList]);

  // Calculate cohort average scores for each subject
  const cohortMeans = useMemo(() => {
    if (students.length === 0) return { Math: 0, Science: 0, English: 0, History: 0, Computer_Science: 0, Average: 0 };
    const total = students.length;
    return {
      Math: students.reduce((sum, s) => sum + s.Math, 0) / total,
      Science: students.reduce((sum, s) => sum + s.Science, 0) / total,
      English: students.reduce((sum, s) => sum + s.English, 0) / total,
      History: students.reduce((sum, s) => sum + s.History, 0) / total,
      Computer_Science: students.reduce((sum, s) => sum + s.Computer_Science, 0) / total,
      Average: students.reduce((sum, s) => sum + s.Average, 0) / total,
    };
  }, [students]);

  // Radar Chart Data formatting
  const radarData = useMemo(() => {
    if (!student) return [];
    return [
      { subject: "Math", Student: student.Math, Cohort: Math.round(cohortMeans.Math) },
      { subject: "Science", Student: student.Science, Cohort: Math.round(cohortMeans.Science) },
      { subject: "English", Student: student.English, Cohort: Math.round(cohortMeans.English) },
      { subject: "History", Student: student.History, Cohort: Math.round(cohortMeans.History) },
      { subject: "Computer Sci", Student: student.Computer_Science, Cohort: Math.round(cohortMeans.Computer_Science) },
    ];
  }, [student, cohortMeans]);

  // Subject Table Data formatting
  const subjectComparisonData = useMemo(() => {
    if (!student) return [];
    const subjects = [
      { key: "Math", label: "Math" },
      { key: "Science", label: "Science" },
      { key: "English", label: "English" },
      { key: "History", label: "History" },
      { key: "Computer_Science", label: "Computer Science" },
    ];

    return subjects.map((sub) => {
      const studentScore = student[sub.key as keyof Student] as number;
      const avgScore = cohortMeans[sub.key as keyof typeof cohortMeans];
      const delta = studentScore - avgScore;

      return {
        subject: sub.label,
        studentScore,
        avgScore: Math.round(avgScore * 10) / 10,
        delta: Math.round(delta * 10) / 10,
      };
    });
  }, [student, cohortMeans]);

  // Weak Subject Detection
  const weakSubjects = useMemo(() => {
    if (!student) return [];
    const subjects = [
      { key: "Math", label: "Math" },
      { key: "Science", label: "Science" },
      { key: "English", label: "English" },
      { key: "History", label: "History" },
      { key: "Computer_Science", label: "Computer Science" },
    ];
    return subjects
      .filter((sub) => (student[sub.key as keyof Student] as number) < 65)
      .map((sub) => sub.label);
  }, [student]);

  if (!student) {
    return <div className="custom-card">No student data available. Please generate or upload a dataset.</div>;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Search Bar Dropdown Row */}
      <div className="custom-card" style={{ padding: "1.25rem 1.75rem", marginBottom: 0 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 3fr", gap: "1.5rem", alignItems: "center" }}>
          <div>
            <label style={{ marginBottom: "6px" }}>Select Student Profile</label>
            <select
              value={selectedStudentName}
              onChange={(e) => setSelectedStudentName(e.target.value)}
            >
              {sortedStudentsList.map((s) => (
                <option key={s.Student_ID} value={s.Name}>
                  {s.Name} ({s.Student_ID})
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", paddingLeft: "1rem" }}>
            <span style={{ padding: "6px 12px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.06)", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              StudentID: <strong style={{ color: "white" }}>{student.Student_ID}</strong>
            </span>
            <span style={{ padding: "6px 12px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.06)", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              Grade: <strong style={{ color: "white" }}>{student.Grade_Level}</strong>
            </span>
            <span style={{ padding: "6px 12px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.03)", border: "1px solid rgba(255, 255, 255, 0.06)", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              Gender: <strong style={{ color: "white" }}>{student.Gender}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="kpi-card-grid">
        <div className="kpi-card">
          <div className="kpi-title">Current GPA Average</div>
          <div className="kpi-value">{student.Average.toFixed(1)}%</div>
          <div className="kpi-subtext">Cohort Average: {cohortMeans.Average.toFixed(1)}%</div>
        </div>
        <div className="kpi-card support">
          <div className="kpi-title">Letter Grade</div>
          <div className="kpi-value">{student.Grade}</div>
          <div className="kpi-subtext">Performance Level: {student.Performance_Level.split(" ")[0]}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Attendance Rate</div>
          <div className="kpi-value">{student.Attendance.toFixed(1)}%</div>
          <div className="kpi-subtext">Risk Assessment: {student.Attendance_Risk}</div>
        </div>
        <div className={`kpi-card ${student.Academic_Risk ? "risk" : "topper"}`}>
          <div className="kpi-title">Academic Support Status</div>
          <div className="kpi-value" style={{ fontSize: "1.5rem", paddingTop: "0.4rem", paddingBottom: "0.15rem" }}>
            {student.Academic_Risk ? "⚠️ Intervention Needed" : "✅ Good Standing"}
          </div>
          <div className="kpi-subtext" style={{ fontSize: "0.7rem" }}>
            Parent Support: {student.Parental_Support} | Study: {student.Study_Hours}h/wk
          </div>
        </div>
      </div>

      {/* Details Split Columns */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
        {/* Left: Radar Chart Strengths Comparison */}
        <div className="custom-card" style={{ marginBottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <h3 style={{ marginBottom: "1rem" }}>🕸️ Radar Strengths Profile vs Class Mean</h3>
          <div style={{ height: "340px", width: "100%" }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart outerRadius="75%" data={radarData}>
                <PolarGrid stroke="#222530" />
                <PolarAngleAxis dataKey="subject" stroke="#94A3B8" />
                <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" />
                <Radar
                  name={student.Name}
                  dataKey="Student"
                  stroke="var(--accent-cyan)"
                  fill="var(--accent-cyan)"
                  fillOpacity={0.35}
                />
                <Radar
                  name="Cohort Average"
                  dataKey="Cohort"
                  stroke="var(--accent-green)"
                  fill="var(--accent-green)"
                  fillOpacity={0.15}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Table Comparison & Alerts */}
        <div className="custom-card" style={{ marginBottom: 0, display: "flex", flexDirection: "column", gap: "1rem" }}>
          <h3>📋 Detailed Subject Breakdown for {student.Name}</h3>
          
          <div style={{ flex: 1, overflowX: "auto" }}>
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Student Score</th>
                  <th>Cohort Avg</th>
                  <th>Delta vs Cohort</th>
                </tr>
              </thead>
              <tbody>
                {subjectComparisonData.map((item, idx) => {
                  const isNegative = item.delta < 0;
                  return (
                    <tr key={idx}>
                      <td style={{ fontWeight: 500 }}>{item.subject}</td>
                      <td>{item.studentScore}%</td>
                      <td style={{ color: "#94A3B8" }}>{item.avgScore}%</td>
                      <td>
                        <span className={`badge ${isNegative ? "badge-danger" : "badge-success"}`}>
                          {isNegative ? "" : "+"}{item.delta}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Action Recommendations Box */}
          <div style={{ padding: "12px 16px", borderRadius: "10px", backgroundColor: "#121216", border: "1px solid var(--border-color)", marginTop: "8px" }}>
            <h4 style={{ fontSize: "0.85rem", textTransform: "uppercase", color: "#94A3B8", letterSpacing: "0.05em", marginBottom: "8px" }}>
              🛠️ AI Recommended Academic Interventions
            </h4>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {/* Weak Subjects Alert */}
              {weakSubjects.length > 0 ? (
                <div style={{ color: "var(--accent-red)", fontSize: "0.85rem" }}>
                  ⚠️ <strong>Weak Subject Alert</strong>: Scoring below 65% in: <strong>{weakSubjects.join(", ")}</strong>. Mandatory tutoring is advised.
                </div>
              ) : (
                <div style={{ color: "var(--accent-green)", fontSize: "0.85rem" }}>
                  ✅ <strong>Academic Standing</strong>: Score is above 65% in all core subjects. Good academic standing.
                </div>
              )}

              {/* Attendance and Support Advisory */}
              <div style={{ fontSize: "0.85rem", color: "#CBD5E1" }}>
                {student.Academic_Risk ? (
                  student.Attendance < 75 ? (
                    <div>
                      🚨 <strong>High Risk Intervention plan</strong>: Critical attendance alert. Conduct parental review to address attendance barriers. Setup daily sign-in schedule.
                    </div>
                  ) : (
                    <div>
                      📊 <strong>Academic Intervention plan</strong>: Setup extra homework sessions and structured homework helper program. Monitor grade progress weekly.
                    </div>
                  )
                ) : (
                  <div>
                    🏆 <strong>Enrichment plan</strong>: Student is performing very well. Maintain current study patterns. Recommend participating in peer mentoring or advanced projects.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
