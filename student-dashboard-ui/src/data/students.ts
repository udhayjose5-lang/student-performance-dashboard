import rawStudentData from "./students.json";

export interface Student {
  Student_ID: string;
  Name: string;
  Grade_Level: string;
  Gender: string;
  Attendance: number;
  Study_Hours: number;
  Parental_Support: string;
  Extracurricular: string;
  Math: number;
  Science: number;
  English: number;
  History: number;
  Computer_Science: number;
  // Preprocessed/Calculated
  Average: number;
  Grade: string;
  Performance_Level: string;
  Attendance_Risk: string;
  Academic_Risk: boolean;
}

export function calculateGrade(avg: number): string {
  if (avg >= 90) return "A+";
  if (avg >= 80) return "A";
  if (avg >= 70) return "B";
  if (avg >= 60) return "C";
  return "D";
}

export function getPerformanceLevel(avg: number): string {
  if (avg >= 90) return "Elite (>=90)";
  if (avg >= 75) return "Proficient (75-89)";
  if (avg >= 60) return "Developing (60-74)";
  return "Underperforming (<60)";
}

export function checkAttendanceRisk(att: number): string {
  if (att < 75.0) return "High Risk";
  if (att < 85.0) return "Moderate Risk";
  return "Low Risk";
}

export function processStudentData(rawData: any[]): Student[] {
  return rawData.map((item) => {
    // Basic fields parsing
    const math = Number(item.Math || 0);
    const science = Number(item.Science || 0);
    const english = Number(item.English || 0);
    const history = Number(item.History || 0);
    const compSci = Number(item.Computer_Science || item.ComputerScience || 0);
    const attendance = Number(item.Attendance || 0);
    const studyHours = Number(item.Study_Hours || item.StudyHours || 0);

    const average = (math + science + english + history + compSci) / 5;

    return {
      Student_ID: item.Student_ID || "",
      Name: item.Name || "Unknown",
      Grade_Level: item.Grade_Level || "10th Grade",
      Gender: item.Gender || "Male",
      Attendance: attendance,
      Study_Hours: studyHours,
      Parental_Support: item.Parental_Support || "Medium",
      Extracurricular: item.Extracurricular || "No",
      Math: math,
      Science: science,
      English: english,
      History: history,
      Computer_Science: compSci,
      Average: Number(average.toFixed(2)),
      Grade: calculateGrade(average),
      Performance_Level: getPerformanceLevel(average),
      Attendance_Risk: checkAttendanceRisk(attendance),
      Academic_Risk: average < 60 || attendance < 75,
    };
  });
}

// Process student data
export const students: Student[] = processStudentData(rawStudentData);