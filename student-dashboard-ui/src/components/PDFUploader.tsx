import { useState } from "react";

console.log("PDFUploader Loaded");

function PDFUploader() {
  const [fileName, setFileName] = useState("");

  const handleFile = (e: any) => {
    const file = e.target.files[0];

    if (file && file.type === "application/pdf") {
      setFileName(file.name);
    } else {
      alert("Please upload a PDF file");
    }
  };

  return (
    <div
      style={{
        background: "#1e293b",
        padding: "20px",
        borderRadius: "16px",
        marginTop: "20px",
      }}
    >
      <h2>📄 Upload Student Report</h2>

      <input
        type="file"
        accept=".pdf"
        onChange={handleFile}
      />

      {fileName && (
        <p style={{ marginTop: "10px", color: "#22c55e" }}>
          Uploaded: {fileName}
        </p>
      )}
    </div>
  );
}

export default PDFUploader;