function StudentTable({ students = [] }: any) {
  console.log("StudentTable students:", students);

  return (
    <div
      style={{
        background: "#1e293b",
        padding: "20px",
        borderRadius: "16px",
        marginTop: "20px",
      }}
    >
      <h2>🏆 Student Leaderboard</h2>

      <table style={{ width: "100%", color: "white" }}>
        <thead>
          <tr>
            <th>Name</th>
            <th>Math</th>
            <th>Science</th>
            <th>English</th>
          </tr>
        </thead>

        <tbody>
          {students.map((student: any, index: number) => (
            <tr key={index}>
              <td>{student.Name}</td>
              <td>{student.Math}</td>
              <td>{student.Science}</td>
              <td>{student.English}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default StudentTable;