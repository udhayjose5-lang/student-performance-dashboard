import Papa from "papaparse";
// @ts-ignore
declare module "papaparse";

function CSVUploader({ setStudents }: any) {
  const handleCSV = (e: any) => {
    const file = e.target.files[0];

    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,

      complete: (result: any) => {
        setStudents(result.data);
      },
    });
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
      <h2>📊 Upload Students CSV</h2>

      <input
        type="file"
        accept=".csv"
        onChange={handleCSV}
      />
    </div>
  );
}

export default CSVUploader;