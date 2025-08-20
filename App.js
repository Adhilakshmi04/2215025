import React, { useState, useEffect } from "react";

function App() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [logs, setLogs] = useState([]);
  const [logId, setLogId] = useState("195afd22-48f8-46bd-b8e6-25e6c0391f04"); 
  const handleSubmit = async () => {
    const res = await fetch("http://localhost:5000/shorturls", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url, logId }), 
    });
    const data = await res.json();
    setShortUrl(data.shortLink);
    fetchLogs(); 
  };

  const fetchLogs = async () => {
    const res = await fetch("http://localhost:5000/logs");
    const data = await res.json();
    setLogs(data);
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>URL Shortener</h2>
      <input
        type="text"
        placeholder="Enter URL"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        style={{ width: "300px", padding: "10px" }}
      />
      <button
        onClick={handleSubmit}
        style={{ marginLeft: "10px", padding: "10px" }}
      >
        Shorten
      </button>

      {shortUrl && (
        <p>
          Short URL: <a href={shortUrl}>{shortUrl}</a>
        </p>
      )}

    </div>
  );
}

export default App;