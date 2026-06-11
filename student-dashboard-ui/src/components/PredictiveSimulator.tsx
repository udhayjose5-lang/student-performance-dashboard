import { useState, useMemo } from "react";
import { type Student } from "../data/students";
import { ClientStudentPredictor, type PredictionResult } from "../utils/predictor";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

interface PredictiveSimulatorProps {
  students: Student[];
  predictor: ClientStudentPredictor;
}

export default function PredictiveSimulator({ predictor }: PredictiveSimulatorProps) {
  // Simulator Input States
  const [gradeLevel, setGradeLevel] = useState("10th Grade");
  const [gender, setGender] = useState("Female");
  const [attendance, setAttendance] = useState(85.0);
  const [studyHours, setStudyHours] = useState(10);
  const [parentalSupport, setParentalSupport] = useState("Medium");
  const [extracurricular, setExtracurricular] = useState("No");

  // Re-run prediction whenever input values change
  const prediction: PredictionResult = useMemo(() => {
    if (!predictor.isTrained) {
      return {
        predicted_average: 0,
        predicted_grade: "N/A",
        risk_probability: 0,
        risk_classification: "Uninitialized",
      };
    }
    return predictor.predict(
      gradeLevel,
      gender,
      attendance,
      studyHours,
      parentalSupport,
      extracurricular
    );
  }, [predictor, gradeLevel, gender, attendance, studyHours, parentalSupport, extracurricular]);

  // Format Feature Importances for Chart
  const featureImportanceChartData = useMemo(() => {
    const importances = predictor.featureImportances;
    return Object.entries(importances)
      .map(([name, val]) => ({
        name,
        Percentage: Math.round(val * 1000) / 10,
      }))
      .sort((a, b) => a.Percentage - b.Percentage); // Sort ascending for horizontal bar chart
  }, [predictor]);

  // Accent risk color
  const riskColor = prediction.risk_classification === "Normal Status" ? "var(--accent-green)" : "var(--accent-red)";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.5rem", margin: "0 auto", maxWidth: "1200px" }}>
      {/* Left Column: Interactive Input Controls */}
      <div className="custom-card" style={{ marginBottom: 0 }}>
        <h3 style={{ marginBottom: "10px" }}>🔮 Interactive Academic Simulator</h3>
        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
          Modify the parameters below to dynamically run ML grade predictions and dropout risk evaluations.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {/* Grade Level Select */}
          <div>
            <label>Grade Level</label>
            <select value={gradeLevel} onChange={(e) => setGradeLevel(e.target.value)}>
              <option value="9th Grade">9th Grade</option>
              <option value="10th Grade">10th Grade</option>
              <option value="11th Grade">11th Grade</option>
              <option value="12th Grade">12th Grade</option>
            </select>
          </div>

          {/* Gender Orientation Select */}
          <div>
            <label>Gender Orientation</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Non-Binary">Non-Binary</option>
            </select>
          </div>

          {/* Attendance Slider */}
          <div>
            <div style={{ display: "flex", justifyContent: "between", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              <label>Target Attendance Rate</label>
              <span style={{ marginLeft: "auto", fontWeight: 700, color: "white" }}>{attendance.toFixed(1)}%</span>
            </div>
            <input
              type="range"
              min="40.0"
              max="100.0"
              step="0.5"
              value={attendance}
              onChange={(e) => setAttendance(Number(e.target.value))}
            />
          </div>

          {/* Study Hours Slider */}
          <div>
            <div style={{ display: "flex", justifyContent: "between", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              <label>Weekly Study Commitment</label>
              <span style={{ marginLeft: "auto", fontWeight: 700, color: "white" }}>{studyHours} Hours</span>
            </div>
            <input
              type="range"
              min="0"
              max="35"
              step="1"
              value={studyHours}
              onChange={(e) => setStudyHours(Number(e.target.value))}
            />
          </div>

          {/* Parental Engagement Slider/Select */}
          <div>
            <div style={{ display: "flex", justifyContent: "between", fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
              <label>Parental Engagement Support</label>
              <span style={{ marginLeft: "auto", fontWeight: 700, color: "white" }}>{parentalSupport} Support</span>
            </div>
            <select value={parentalSupport} onChange={(e) => setParentalSupport(e.target.value)}>
              <option value="Low">Low Engagement</option>
              <option value="Medium">Medium Engagement</option>
              <option value="High">High Engagement</option>
            </select>
          </div>

          {/* Extracurricular activities Radio */}
          <div>
            <label>Extracurricular Activities</label>
            <div style={{ display: "flex", gap: "1.5rem", marginTop: "4px" }}>
              {["Yes", "No"].map((opt) => (
                <label key={opt} style={{ display: "flex", alignItems: "center", gap: "6px", cursor: "pointer", fontSize: "0.9rem", color: "white" }}>
                  <input
                    type="radio"
                    name="extracurricular"
                    value={opt}
                    checked={extracurricular === opt}
                    onChange={() => setExtracurricular(opt)}
                    style={{ cursor: "pointer", accentColor: "var(--accent-cyan)" }}
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Model Output Cards & Feature Importance */}
      <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
        {/* Output metrics Card */}
        <div className="custom-card" style={{ marginBottom: 0 }}>
          <h3 style={{ marginBottom: "1rem" }}>📊 Prediction Outputs</h3>

          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {/* Predicted Average Grade */}
            <div
              style={{
                background: "rgba(0, 242, 254, 0.02)",
                borderRadius: "12px",
                padding: "1.5rem",
                border: "1px solid rgba(0, 242, 254, 0.15)",
                boxShadow: "0 8px 32px rgba(0, 242, 254, 0.05)",
              }}
            >
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em" }}>
                Predicted Overall Grade
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginTop: "0.5rem" }}>
                <span style={{ fontSize: "3.5rem", fontWeight: 700, color: "var(--accent-cyan)", textShadow: "0 0 15px rgba(0, 242, 254, 0.25)" }}>
                  {prediction.predicted_average.toFixed(1)}%
                </span>
                <span style={{ fontSize: "1.75rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                  (Grade: {prediction.predicted_grade})
                </span>
              </div>
            </div>

            {/* Academic Risk Index */}
            <div
              style={{
                background: `rgba(${prediction.risk_classification === "Normal Status" ? "16, 185, 129" : "239, 68, 68"}, 0.02)`,
                borderRadius: "12px",
                padding: "1.5rem",
                border: `1px solid rgba(${prediction.risk_classification === "Normal Status" ? "16, 185, 129" : "239, 68, 68"}, 0.15)`,
                borderLeft: `5px solid ${riskColor}`,
                boxShadow: `0 8px 32px rgba(${prediction.risk_classification === "Normal Status" ? "16, 185, 129" : "239, 68, 68"}, 0.05)`,
              }}
            >
              <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", textTransform: "uppercase", fontWeight: 600, letterSpacing: "0.05em" }}>
                Academic Risk Index
              </div>
              <div style={{ fontSize: "2.25rem", fontWeight: 700, color: riskColor, marginTop: "0.5rem" }}>
                {prediction.risk_classification}
              </div>
              <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.5rem" }}>
                Model computes a <strong style={{ color: "white" }}>{prediction.risk_probability}%</strong> probability of academic intervention requirements.
              </div>
            </div>
          </div>
        </div>

        {/* Feature Importance Chart Card */}
        <div className="custom-card" style={{ marginBottom: 0, flex: 1, display: "flex", flexDirection: "column" }}>
          <h4 style={{ fontSize: "0.9rem", color: "white", fontWeight: 600, marginBottom: "0.75rem" }}>
            🧠 What drives student success? (Relative Importance)
          </h4>

          <div style={{ flex: 1, minHeight: "220px", width: "100%" }}>
            {featureImportanceChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="horizontal"
                  data={featureImportanceChartData}
                  margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="importanceCyanGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--accent-cyan)" stopOpacity={1} />
                      <stop offset="100%" stopColor="#00b7c0" stopOpacity={0.6} />
                    </linearGradient>
                    <linearGradient id="importanceBlueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3B82F6" stopOpacity={1} />
                      <stop offset="100%" stopColor="#1e40af" stopOpacity={0.6} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#222530" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="#64748B" style={{ fontSize: "0.75rem" }} />
                  <YAxis unit="%" domain={[0, "auto"]} stroke="#64748B" style={{ fontSize: "0.75rem" }} />
                  <Tooltip cursor={{ fill: "rgba(255, 255, 255, 0.04)" }} />
                  <Bar dataKey="Percentage" radius={[4, 4, 0, 0]}>
                    {featureImportanceChartData.map((_entry, index) => {
                      const grad = index % 2 === 0 ? "url(#importanceBlueGrad)" : "url(#importanceCyanGrad)";
                      return <Cell key={`cell-${index}`} fill={grad} />;
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", color: "#94A3B8" }}>
                No importance metrics
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
