import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function SubjectChart({ students = [] }: any) {
  console.log("SubjectChart students:", students);

  if (!students || students.length === 0) {
    return (
      <div
        style={{
          background: "#1e293b",
          padding: "20px",
          borderRadius: "16px",
          marginTop: "20px",
          color: "white",
        }}
      >
        <h2>📊 Subject Performance</h2>
        <p>No student data available</p>
      </div>
    );
  }

  const data = [
    {
      subject: "Math",
      score:
        students.reduce(
          (sum: number, s: any) => sum + Number(s.Math || 0),
          0
        ) / students.length,
    },
    {
      subject: "Science",
      score:
        students.reduce(
          (sum: number, s: any) => sum + Number(s.Science || 0),
          0
        ) / students.length,
    },
    {
      subject: "English",
      score:
        students.reduce(
          (sum: number, s: any) => sum + Number(s.English || 0),
          0
        ) / students.length,
    },
  ];

  return (
    <div
      style={{
        background: "#1e293b",
        padding: "20px",
        borderRadius: "16px",
        marginTop: "20px",
      }}
    >
      <h2>📊 Subject Performance</h2>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <XAxis dataKey="subject" />
          <YAxis />
          <Tooltip />
          <Bar dataKey="score" fill="#60a5fa" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default SubjectChart;