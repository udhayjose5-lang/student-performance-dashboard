function DownloadReport({ students }: any) {
  const downloadReport = () => {
    let report = "STUDENT ANALYTICS REPORT\n\n";

    students.forEach((student: any) => {
      report += `
Name: ${student.Name}
Math: ${student.Math}
Science: ${student.Science}
English: ${student.English}

`;
    });

    const blob = new Blob([report], {
      type: "text/plain",
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "Student_Report.txt";
    a.click();
  };

  return (
    <div
      style={{
        marginTop: "20px",
        textAlign: "center",
      }}
    >
      <button
        onClick={downloadReport}
        style={{
          padding: "12px 24px",
          borderRadius: "10px",
          border: "none",
          background: "#2563eb",
          color: "white",
          fontSize: "16px",
          cursor: "pointer",
        }}
      >
        📥 Download Analytics Report
      </button>
    </div>
  );
}

export default DownloadReport;