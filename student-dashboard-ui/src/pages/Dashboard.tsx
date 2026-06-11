import { useState, useMemo } from "react";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import CohortOverview from "../components/CohortOverview";
import StudentDeepDive from "../components/StudentDeepDive";
import PredictiveSimulator from "../components/PredictiveSimulator";
import DataManagementView from "../components/DataManagementView";
import { type Student, students as initialStudents } from "../data/students";
import { ClientStudentPredictor } from "../utils/predictor";

export default function Dashboard() {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [activeTab, setActiveTab] = useState("📊 Cohort Overview");
  const [isCSVActive, setIsCSVActive] = useState(false);

  // Re-instantiate and train predictor whenever the student dataset changes
  const predictor = useMemo(() => {
    const p = new ClientStudentPredictor();
    if (students.length >= 15) {
      try {
        p.train(students);
      } catch (err) {
        console.error("Failed to train predictor:", err);
      }
    }
    return p;
  }, [students]);

  // Read model performance metrics from predictor
  const modelMetrics = useMemo(() => {
    return predictor.isTrained ? predictor.metrics : null;
  }, [predictor]);

  const handleDataLoaded = (newStudents: Student[]) => {
    setStudents(newStudents);
    setIsCSVActive(true);
  };

  return (
    <div className="dashboard-container">
      {/* Animated Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onDataLoaded={handleDataLoaded}
        isCSVActive={isCSVActive}
        accuracy={modelMetrics ? modelMetrics.classification_accuracy : null}
        r2={modelMetrics ? modelMetrics.regression_r2 : null}
      />

      {/* Main View Display */}
      <div className="main-content">
        <Navbar activeTab={activeTab} />

        {activeTab === "📊 Cohort Overview" && (
          <CohortOverview students={students} />
        )}

        {activeTab === "🎓 Student Deep-Dive" && (
          <StudentDeepDive students={students} />
        )}

        {activeTab === "🔮 Predictive AI Insights" && (
          <PredictiveSimulator students={students} predictor={predictor} />
        )}

        {activeTab === "⚙️ Data Management" && (
          <DataManagementView
            students={students}
            onDataLoaded={handleDataLoaded}
            isCSVActive={isCSVActive}
          />
        )}
      </div>
    </div>
  );
}