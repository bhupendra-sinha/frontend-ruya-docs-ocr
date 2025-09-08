import { useRef, useState } from "react";
import "./App.css";

interface UploadResponse {
  fileName: string;
  documentType: string;
}

function App() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [responses, setResponses] = useState<UploadResponse[]>([]);
  const [loading, setLoading] = useState(false);

  const onSelectFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files ? Array.from(e.target.files) : [];
    setFiles((prevFiles) => [...prevFiles, ...selected]);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const clearFiles = () => {
    setFiles([]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };

  const onUpload = async () => {
    if (files.length === 0) return;

    const form = new FormData();
    files.forEach((file) => form.append("files", file));

    try {
      setLoading(true);

      const res = await fetch(
        "https://ruya-docs-ocr.onrender.com/api/file/upload",
        {
          method: "POST",
          body: form,
        }
      );

      const data: {
        data: UploadResponse[] | null;
        status: "success" | "error";
        error?: { code: string; message: string };
      } = await res.json();

      if (data.status === "error") {
        // Backend returned an error
        throw new Error(data.error?.message || "Upload failed");
      }

      // Success
      setResponses(data.data || []);
      setFiles([]); // clear selected files
      if (inputRef.current) inputRef.current.value = "";
      alert("Files uploaded successfully!");
    } catch (error: unknown) {
      let message = "Something went wrong!";

      if (error instanceof Error) {
        message = error.message;
      }

      console.log(error);
      alert(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page">
      <div className="upload-card">
        <h1 className="title">Upload Multiple Files</h1>
        <p className="subtitle">
          Select multiple files to upload. You can remove individual files
          before uploading.
        </p>

        <label
          htmlFor="file"
          className="file-trigger"
          role="button"
          tabIndex={0}
        >
          <input
            id="file"
            ref={inputRef}
            type="file"
            accept="image/*,application/pdf"
            multiple
            onChange={onSelectFiles}
            className="file-input"
            aria-label="Choose files to upload"
          />
          <span>Select files</span>
        </label>

        {files.length > 0 ? (
          <div className="file-list">
            {files.map((file, idx) => (
              <div key={idx} className="file-chip" title={file.name}>
                <div className="file-meta">
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">• {formatBytes(file.size)}</span>
                </div>
                <button
                  className="clear-btn"
                  onClick={() => removeFile(idx)}
                  aria-label="Remove file"
                >
                  ×
                </button>
              </div>
            ))}
            <button className="clear-btn" onClick={clearFiles}>
              Clear All
            </button>
          </div>
        ) : (
          <p className="hint">No files selected yet</p>
        )}

        <div className="actions">
          <button
            className="primary-btn"
            onClick={onUpload}
            disabled={files.length === 0 || loading}
          >
            {loading ? "Uploading..." : "Upload"}
          </button>
        </div>
      </div>

      {/* 🔹 Results Table */}
      {responses.length > 0 && (
        <div className="results">
          <h2 className="title">Upload Results</h2>
          <table className="results-table">
            <thead>
              <tr>
                <th>Index</th>
                <th>File Name</th>
                <th>Document Type</th>
              </tr>
            </thead>
            <tbody>
              {responses.map((res, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td>{res.fileName}</td>
                  <td>{res.documentType}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default App;
