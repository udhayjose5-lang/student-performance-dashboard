function AIInsights({ students }: any) {
  if (!students || students.length === 0) {
    return null;
  }

  const topStudent = students.reduce((prev: any, current: any) => {
    const prevAvg =
      (Number(prev.Math) +
        Number(prev.Science) +
        Number(prev.English)) / 3;

    const currentAvg =
      (Number(current.Math) +
        Number(current.Science) +
        Number(current.English)) / 3;

    return currentAvg > prevAvg ? current : prev;
  });

  const avgAttendance =
    students.reduce(
      (sum: number, s: any) =>
        sum + Number(s.Attendance),
      0
    ) / students.length;

  const subjects = [
    {
      name: "Math",
      avg:
        students.reduce(
          (sum: number, s: any) =>
            sum + Number(s.Math),
          0
        ) / students.length,
    },
    {
      name: "Science",
      avg:
        students.reduce(
          (sum: number, s: any) =>
            sum + Number(s.Science),
          0
        ) / students.length,
    },
    {
      name: "English",
      avg:
        students.reduce(
          (sum: number, s: any) =>
            sum + Number(s.English),
          0
        ) / students.length,
    },
  ];

  const bestSubject = subjects.reduce((a, b) =>
    a.avg > b.avg ? a : b
  );

  const atRiskStudents = students.filter((s: any) => {
    const avg =
      (Number(s.Math) +
        Number(s.Science) +
        Number(s.English)) / 3;

    return avg < 70;
  });

return (
  <div
    style={{
      background: "#1e293b",
      padding: "20px",
      borderRadius: "16px",
      marginTop: "20px",
      color: "white",
      textAlign: "center",
    }}
  >
    <h2>🤖 AI Insights</h2>

    <p>
      🏆 Top Performer: <b>{topStudent.Name}</b>
    </p>

    <p>
      📈 Average Attendance: <b>{avgAttendance.toFixed(1)}%</b>
    </p>

    <p>
      📚 Best Subject: <b>{bestSubject.name}</b>
    </p>

    <p>
  ⚠️ Students At Risk: <b>{atRiskStudents.length}</b>
</p>

{atRiskStudents.length > 0 && (
  <div
    style={{
      background: "#7f1d1d",
      padding: "10px",
      borderRadius: "10px",
      marginTop: "10px",
    }}
  >
    <strong>Risk Students:</strong>

    {atRiskStudents.map((student: any, index: number) => (
      <div key={index}>
        🚨 {student.Name}
      </div>
    ))}
  </div>
)}
  </div>
);
}

export default AIInsights;