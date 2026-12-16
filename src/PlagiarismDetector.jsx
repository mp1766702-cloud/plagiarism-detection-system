
import { useState } from "react";

import {
  analyse,
  buildReportText
} from "./utils/plagiarism";

import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

import "./PlagiarismDetector.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function PlagiarismDetector() {
  const [original, setOriginal] = useState("");
  const [compared, setCompared] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Read TXT and PDF files
  async function readFile(file, setter) {
    if (!file) return;

    const extension = file.name.split(".").pop().toLowerCase();

    try {
      let extractedText = "";

      if (extension === "txt") {
        extractedText = await file.text();
      } 
      else if (extension === "pdf") {
        const buffer = await file.arrayBuffer();

        const pdf = await pdfjsLib.getDocument({
          data: new Uint8Array(buffer)
        }).promise;

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
          const page = await pdf.getPage(pageNumber);
          const content = await page.getTextContent();

          extractedText +=
            content.items
              .map((item) => item.str || "")
              .join(" ") + "\n";
        }
      } 
      else {
        setError("Please upload only PDF or TXT files.");
        return;
      }

      if (!extractedText.trim()) {
        setError("No readable text found in this file.");
        return;
      }

      setter(extractedText);
      setResult(null);
      setError("");

    } catch (error) {
      console.error("File reading error:", error);
      setError("Unable to read this file. Please try another PDF or TXT file.");
    }
  }

  function compareDocuments() {
    if (!original.trim() || !compared.trim()) {
      setError("Please upload or enter both documents.");
      return;
    }

    const analysis = analyse(original, compared);

    setResult(analysis);
    setError("");
  }

  function downloadReport() {
    if (!result) return;

    const report = buildReportText(
      original,
      compared,
      result
    );

    const blob = new Blob([report], {
      type: "text/plain"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "Plagiarism_Report.txt";
    link.click();

    URL.revokeObjectURL(url);
  }

  function resetAll() {
    setOriginal("");
    setCompared("");
    setResult(null);
    setError("");
  }

  return (
    <div className="app-container">

      <header className="header">
        <div className="logo">PD</div>

        <div>
          <h1>Plagiarism Detection System</h1>
          <p>Smart Document Comparison Tool</p>
        </div>
      </header>

      <main className="main-content">

        <section className="welcome">
          <h2>Document Similarity Checker</h2>
          <p>
            Compare two documents and identify
            matching words and sentences.
          </p>
        </section>

        <section className="document-grid">

          <div className="document-card">
            <h3>Original Document</h3>

            <label className="upload-label">
              Upload PDF / TXT File
              <input
                type="file"
                accept=".txt,.pdf,text/plain,application/pdf"
                onChange={(e) =>
                  readFile(e.target.files[0], setOriginal)
                }
              />
            </label>

            <textarea
              value={original}
              onChange={(e) => {
                setOriginal(e.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="Enter original document text here..."
            />

            <span className="word-info">
              {original.trim()
                ? original.trim().split(/\s+/).length
                : 0} words
            </span>
          </div>

          <div className="document-card">
            <h3>Compared Document</h3>

            <label className="upload-label">
              Upload PDF / TXT File
              <input
                type="file"
                accept=".txt,.pdf,text/plain,application/pdf"
                onChange={(e) =>
                  readFile(e.target.files[0], setCompared)
                }
              />
            </label>

            <textarea
              value={compared}
              onChange={(e) => {
                setCompared(e.target.value);
                setResult(null);
                setError("");
              }}
              placeholder="Enter document to compare here..."
            />

            <span className="word-info">
              {compared.trim()
                ? compared.trim().split(/\s+/).length
                : 0} words
            </span>
          </div>

        </section>

        {error && (
          <p className="error-message">{error}</p>
        )}

        <div className="action-buttons">

          <button
            className="compare-button"
            onClick={compareDocuments}
          >
            Compare Documents
          </button>

          <button
            className="reset-button"
            onClick={resetAll}
          >
            Reset
          </button>

        </div>

        {result && (
          <section className="results-section">

            <h2>Analysis Results</h2>

            <div className="result-card">
              <h3>Similarity Percentage</h3>

              <div className="percentage">
                {result.similarity}%
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${result.similarity}%`
                  }}
                />
              </div>

              <p>
                {result.similarity >= 50
                  ? "High Text Similarity"
                  : result.similarity >= 20
                  ? "Moderate Text Similarity"
                  : "Low Text Similarity"}
              </p>
            </div>

            <div className="stats-grid">

              <div className="stat-card">
                <h3>Original Words</h3>
                <strong>{result.originalWordCount}</strong>
              </div>

              <div className="stat-card">
                <h3>Compared Words</h3>
                <strong>{result.comparedWordCount}</strong>
              </div>

              <div className="stat-card">
                <h3>Matching Words</h3>
                <strong>{result.matchingWords.length}</strong>
              </div>

              <div className="stat-card">
                <h3>Matching Sentences</h3>
                <strong>{result.matchingSentences.length}</strong>
              </div>

            </div>

            <div className="matching-card">
              <h3>Matching Words</h3>

              <p>
                {result.matchingWords.length
                  ? result.matchingWords.join(", ")
                  : "No matching words found."}
              </p>
            </div>

            <div className="matching-card">
              <h3>Matching Sentences</h3>

              {result.matchingSentences.length ? (
                <ul>
                  {result.matchingSentences.map(
                    (sentence, index) => (
                      <li key={index}>{sentence}</li>
                    )
                  )}
                </ul>
              ) : (
                <p>No exact matching sentences found.</p>
              )}
            </div>

            <button
              className="download-button"
              onClick={downloadReport}
            >
              Download Report
            </button>

            <p className="disclaimer">
              This tool measures textual similarity.
              A similarity score alone does not prove plagiarism.
            </p>

          </section>
        )}

      </main>

      <footer>
        <p>
          Plagiarism Detection System | React Project
        </p>
      </footer>

    </div>
  );
}

export default PlagiarismDetector;
