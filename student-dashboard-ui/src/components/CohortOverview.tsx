import { useState, useMemo } from "react";
import { type Student } from "../data/students";
import { InsightsGenerator } from "../utils/insights";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
  PieChart,
  Pie,
  Cell,
  Legend,
  LineChart,
  Line,
} from "recharts";

interface CohortOverviewProps {
  students: Student[];
}

const COLORS = ["#10B981", "#3B82F6", "#F59E0B", "#EF4444"]; // Success, Info, Warning, Danger

export default function CohortOverview({ students }: CohortOverviewProps) {
  // Filter States
  const [selectedGrade, setSelectedGrade] = useState("All Grades");
  const [selectedGender, setSelectedGender] = useState("All Genders");
  const [selectedRisk, setSelectedRisk] = useState("All Risk States");

  // Get unique filter values
  const gradesList = useMemo(() => ["All Grades", ...Array.from(new Set(students.map((s) => s.Grade_Level))).sort()], [students]);
  const gendersList = useMemo(() => ["All Genders", ...Array.from(new Set(students.map((s) => s.Gender))).sort()], [students]);
  const riskStatesList = ["All Risk States", "Low Risk", "Moderate Risk", "High Risk"];

  // Filtered Students
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchGrade = selectedGrade === "All Grades" || s.Grade_Level === selectedGrade;
      const matchGender = selectedGender === "All Genders" || s.Gender === selectedGender;
      const matchRisk = selectedRisk === "All Risk States" || s.Attendance_Risk === selectedRisk;
      return matchGrade && matchGender && matchRisk;
    });
  }, [students, selectedGrade, selectedGender, selectedRisk]);

  // Cohort Metrics
  const metrics = useMemo(() => {
    if (filteredStudents.length === 0) {
      return {
        totalStudents: 0,
        overallAvg: 0,
        avgAttendance: 0,
        topperName: "N/A",
        topperScore: 0,
        atRiskCount: 0,
        atRiskPct: 0,
      };
    }

    const totalStudents = filteredStudents.length;
    const overallAvg = filteredStudents.reduce((sum, s) => sum + s.Average, 0) / totalStudents;
    const avgAttendance = filteredStudents.reduce((sum, s) => sum + s.Attendance, 0) / totalStudents;

    let topper = filteredStudents[0];
    filteredStudents.forEach((s) => {
      if (s.Average > topper.Average) topper = s;
    });

    const atRiskCount = filteredStudents.filter((s) => s.Academic_Risk).length;
    const atRiskPct = (atRiskCount / totalStudents) * 100;

    return {
      totalStudents,
      overallAvg: Math.round(overallAvg),
      avgAttendance: Math.round(avgAttendance),
      topperName: topper.Name,
      topperScore: Math.round(topper.Average),
      atRiskCount,
      atRiskPct: Math.round(atRiskPct),
    };
  }, [filteredStudents]);

  // Subject Averages Bar Chart Data
  const subjectChartData = useMemo(() => {
    if (filteredStudents.length === 0) return [];
    const subjects = [
      { key: "Math", label: "Math" },
      { key: "Science", label: "Science" },
      { key: "English", label: "English" },
      { key: "History", label: "History" },
      { key: "Computer_Science", label: "Computer Science" },
    ];

    return subjects.map((sub) => {
      const sum = filteredStudents.reduce((acc, s) => acc + (s[sub.key as keyof Student] as number), 0);
      return {
        subject: sub.label,
        Score: Math.round(sum / filteredStudents.length),
      };
    });
  }, [filteredStudents]);

  // Grade Distribution Pie Data
  const gradeDistributionData = useMemo(() => {
    const counts = { Elite: 0, Proficient: 0, Developing: 0, Underperforming: 0 };
    filteredStudents.forEach((s) => {
      if (s.Average >= 90) counts.Elite++;
      else if (s.Average >= 75) counts.Proficient++;
      else if (s.Average >= 60) counts.Developing++;
      else counts.Underperforming++;
    });

    return [
      { name: "Elite (>=90)", value: counts.Elite },
      { name: "Proficient (75-89)", value: counts.Proficient },
      { name: "Developing (60-74)", value: counts.Developing },
      { name: "Underperforming (<60)", value: counts.Underperforming },
    ].filter((item) => item.value > 0);
  }, [filteredStudents]);

  // Linear Regression Trendline data for Scatter Chart
  const scatterData = useMemo(() => {
    return filteredStudents.map((s) => ({
      attendance: s.Attendance,
      score: s.Average,
      name: s.Name,
    }));
  }, [filteredStudents]);

  const regressionLineData = useMemo(() => {
    const n = filteredStudents.length;
    if (n < 2) return [];

    let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
    filteredStudents.forEach((s) => {
      const x = s.Attendance;
      const y = s.Average;
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumXX += x * x;
    });

    const num = n * sumXY - sumX * sumY;
    const den = n * sumXX - sumX * sumX;
    const slope = den === 0 ? 0 : num / den;
    const intercept = (sumY - slope * sumX) / n;

    // Generate two points at min and max attendance for the trendline
    const minAtt = Math.min(...filteredStudents.map((s) => s.Attendance));
    const maxAtt = Math.max(...filteredStudents.map((s) => s.Attendance));

    return [
      { attendance: minAtt, score: slope * minAtt + intercept },
      { attendance: maxAtt, score: slope * maxAtt + intercept },
    ];
  }, [filteredStudents]);

  // Study hours vs score line chart data
  const studyHoursLineData = useMemo(() => {
    // Group averages by study hours
    const groups: Record<number, { sum: number; count: number }> = {};
    filteredStudents.forEach((s) => {
      const h = s.Study_Hours;
      if (!groups[h]) groups[h] = { sum: 0, count: 0 };
      groups[h].sum += s.Average;
      groups[h].count++;
    });

    return Object.keys(groups)
      .map((h) => ({
        hours: Number(h),
        AverageScore: Math.round(groups[Number(h)].sum / groups[Number(h)].count),
      }))
      .sort((a, b) => a.hours - b.hours);
  }, [filteredStudents]);

  // Cohort Insights
  const insights = useMemo(() => {
    return InsightsGenerator.generateAllInsights(filteredStudents);
  }, [filteredStudents]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* 1. KPI Cards Grid */}
      <div className="kpi-card-grid">
        <div className="kpi-card">
          <div className="kpi-title">Total Active Roster</div>
          <div className="kpi-value">{metrics.totalStudents}</div>
          <div className="kpi-subtext">📊 Registered Students</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Cohort Avg Score</div>
          <div className="kpi-value">{metrics.overallAvg}%</div>
          <div className="kpi-subtext">📈 Cumulative Average</div>
        </div>
        <div className="kpi-card topper">
          <div className="kpi-title">Top Academic Performer</div>
          <div className="kpi-value" style={{ fontSize: "1.45rem", paddingTop: "0.4rem", paddingBottom: "0.15rem" }}>
            {metrics.topperName}
          </div>
          <div className="kpi-subtext">🏆 Highest Avg: {metrics.topperScore}%</div>
        </div>
        <div className="kpi-card risk">
          <div className="kpi-title">Students Academic Risk</div>
          <div className="kpi-value">{metrics.atRiskCount}</div>
          <div className="kpi-subtext">⚠️ {metrics.atRiskPct}% of cohort requires attention</div>
        </div>
      </div>

      {/* 2. Main content Layout Split */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem" }}>
        {/* Left Column (Charts and Filters) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* Filters card */}
          <div className="custom-card" style={{ marginBottom: 0 }}>
            <div className="filter-grid">
              <div>
                <label>Filter Grade Level</label>
                <select value={selectedGrade} onChange={(e) => setSelectedGrade(e.target.value)}>
                  {gradesList.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label>Filter Gender</label>
                <select value={selectedGender} onChange={(e) => setSelectedGender(e.target.value)}>
                  {gendersList.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label>Filter Attendance Risk</label>
                <select value={selectedRisk} onChange={(e) => setSelectedRisk(e.target.value)}>
                  {riskStatesList.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Subject Average Bar Chart */}
            <h3 style={{ marginTop: "1rem" }}>📊 Subject Performance Averages</h3>
            <div style={{ height: "300px", width: "100%", marginTop: "10px" }}>
              {subjectChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={subjectChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="subjectBarGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity={1} />
                        <stop offset="100%" stopColor="#3B82F6" stopOpacity={0.6} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222530" />
                    <XAxis dataKey="subject" stroke="#64748B" style={{ fontSize: "0.8rem" }} />
                    <YAxis domain={[0, 100]} stroke="#64748B" style={{ fontSize: "0.8rem" }} />
                    <Tooltip cursor={{ fill: "rgba(255, 255, 255, 0.04)" }} />
                    <Bar dataKey="Score" fill="url(#subjectBarGrad)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", color: "var(--text-secondary)" }}>
                  No students match filters
                </div>
              )}
            </div>
          </div>

          {/* Scatter Plot Card */}
          <div className="custom-card" style={{ marginBottom: 0 }}>
            <h3>📈 Attendance rate vs Academic Score</h3>
            <div style={{ height: "320px", width: "100%", marginTop: "10px" }}>
              {scatterData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 20, right: 20, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scatterDots" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#3B82F6" stopOpacity={0.8} />
                        <stop offset="100%" stopColor="var(--accent-cyan)" stopOpacity={0.9} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#222530" strokeDasharray="3 3" />
                    <XAxis type="number" dataKey="attendance" name="Attendance" unit="%" domain={[40, 100]} stroke="#64748B" style={{ fontSize: "0.8rem" }} />
                    <YAxis type="number" dataKey="score" name="Average Score" unit="%" domain={[30, 100]} stroke="#64748B" style={{ fontSize: "0.8rem" }} />
                    <ZAxis type="category" dataKey="name" name="Name" />
                    <Tooltip cursor={{ strokeDasharray: "3 3", stroke: "rgba(0, 242, 254, 0.4)" }} />
                    <Scatter name="Students" data={scatterData} fill="url(#scatterDots)" />
                    {regressionLineData.length > 0 && (
                      <Line
                        type="monotone"
                        data={regressionLineData}
                        dataKey="score"
                        stroke="var(--accent-red)"
                        strokeWidth={3}
                        dot={false}
                        activeDot={false}
                        name="Regression Trendline"
                      />
                    )}
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", color: "#94A3B8" }}>
                  No students match filters
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (AI Insights and Donut Chart) */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {/* AI Insights Card */}
          <div className="custom-card" style={{ marginBottom: 0, height: "420px", display: "flex", flexDirection: "column" }}>
            <h3>🔍 Cohort AI Insights</h3>
            <div style={{ overflowY: "auto", flex: 1, paddingRight: "4px" }}>
              {insights.length > 0 ? (
                insights.map((insight, idx) => (
                  <div key={idx} className={`insight-item ${insight.type === "success" ? "success" : insight.type === "warning" ? "warning" : ""}`}>
                    <div className="insight-cat">{insight.category}</div>
                    {/* Render markdown bold elements dynamically */}
                    <span
                      dangerouslySetInnerHTML={{
                        __html: insight.text
                          .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                          .replace(/`/g, ""),
                      }}
                    />
                  </div>
                ))
              ) : (
                <div style={{ color: "#94A3B8", fontSize: "0.9rem", textAlign: "center", marginTop: "20px" }}>
                  No substantial insights discovered for this subset.
                </div>
              )}
            </div>
          </div>

          {/* Donut Chart Card */}
          <div className="custom-card" style={{ marginBottom: 0 }}>
            <h3>📊 Cohort Grade Distribution</h3>
            <div style={{ height: "230px", width: "100%" }}>
              {gradeDistributionData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={gradeDistributionData}
                      cx="50%"
                      cy="45%"
                      innerRadius={55}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {gradeDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} style={{ outline: "none" }} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      iconSize={8}
                      formatter={(value) => <span style={{ color: "#94A3B8", fontSize: "0.75rem", fontWeight: 500 }}>{value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", color: "#94A3B8" }}>
                  No distribution data
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bottom Row: Behavioral Correlation */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem" }}>
        {/* Study Hours correlation chart */}
        <div className="custom-card">
          <h3>📚 Weekly Study Hours vs average Grade</h3>
          <div style={{ height: "230px", width: "100%", marginTop: "10px" }}>
            {studyHoursLineData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={studyHoursLineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#3B82F6" />
                      <stop offset="100%" stopColor="var(--accent-cyan)" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222530" />
                  <XAxis dataKey="hours" name="Study Hours" stroke="#64748B" unit="h" style={{ fontSize: "0.8rem" }} />
                  <YAxis domain={[40, 100]} stroke="#64748B" style={{ fontSize: "0.8rem" }} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="AverageScore"
                    stroke="url(#lineGrad)"
                    strokeWidth={3.5}
                    dot={{ stroke: "var(--accent-cyan)", strokeWidth: 2, r: 4, fill: "#0A0A0C" }}
                    activeDot={{ r: 6, strokeWidth: 0, fill: "var(--accent-cyan)" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", color: "#94A3B8" }}>
                No study correlation data
              </div>
            )}
          </div>
        </div>

        {/* Dynamic support comparison representation */}
        <div className="custom-card">
          <h3>🏠 Parental Engagement Impact on GPA</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "10px" }}>
            {["High", "Medium", "Low"].map((level) => {
              const studentsInLevel = filteredStudents.filter((s) => s.Parental_Support === level);
              const avg = studentsInLevel.length > 0
                ? Math.round(studentsInLevel.reduce((sum, s) => sum + s.Average, 0) / studentsInLevel.length)
                : 0;
              const barColor = level === "High" ? "var(--accent-green)" : level === "Medium" ? "var(--accent-cyan)" : "var(--accent-red)";

              return (
                <div key={level} style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  <div style={{ display: "flex", justifyContent: "between", fontSize: "0.85rem", color: "#94A3B8" }}>
                    <span>{level} Parental Support</span>
                    <span style={{ marginLeft: "auto", fontWeight: 700, color: "white" }}>{avg}% GPA ({studentsInLevel.length} students)</span>
                  </div>
                  <div style={{ width: "100%", height: "12px", backgroundColor: "#121216", borderRadius: "6px", overflow: "hidden", display: "flex" }}>
                    <div style={{ width: `${avg}%`, height: "100%", backgroundColor: barColor, borderRadius: "6px", transition: "width 0.5s ease" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
