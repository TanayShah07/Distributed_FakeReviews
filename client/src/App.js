import { useState } from "react";

function App() {
  const [text, setText] = useState("");
  const [region, setRegion] = useState("Asia");
  const [reviews, setReviews] = useState([]);
  const [result, setResult] = useState(null);

  const addReview = () => {
    if (text.trim() === "") return;

    setReviews([...reviews, { text, region }]);
    setText("");
  };

  const handleAnalyze = async () => {
    if (reviews.length === 0) {
      alert("Add at least one review");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reviews }),
      });

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error("Error:", err);
      alert("Server error. Make sure backend is running.");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Regional Fake Review Detection</h1>

      {/* INPUT */}
      <input
        type="text"
        placeholder="Enter review"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {/* DROPDOWN */}
      <select value={region} onChange={(e) => setRegion(e.target.value)}>
        <option>Asia</option>
        <option>North America</option>
        <option>South America</option>
        <option>Europe</option>
      </select>

      <br /><br />

      {/* BUTTONS */}
      <button onClick={addReview}>Add New Review</button>
      <button onClick={handleAnalyze} style={{ marginLeft: 10 }}>
        Analyze
      </button>

      {/* ALL REVIEWS */}
      <h2>All Reviews</h2>
      {reviews.length === 0 && <p>No reviews added yet</p>}

      {reviews.map((r, i) => (
        <div key={i}>
          {r.text} ({r.region})
        </div>
      ))}

      {/* RESULTS */}
      {result && result.nodes && (
        <div>
          <h2>Regional Nodes</h2>

          {result.nodes.map((node, i) => (
            <div
              key={i}
              style={{
                border: "1px solid gray",
                margin: 10,
                padding: 10,
              }}
            >
              {/* ✅ REGION FIX */}
              <h3>{node.region} Node</h3>

              {/* ACCEPTED */}
              <p><b>Accepted:</b></p>
              {node.accepted.length === 0 && <p>None</p>}
              {node.accepted.map((r, i) => (
                <div key={i} style={{ color: "green" }}>
                  {r}
                </div>
              ))}

              {/* FLAGGED */}
              <p><b>Flagged:</b></p>
              {node.flagged.length === 0 && <p>None</p>}
              {node.flagged.map((r, i) => (
                <div key={i} style={{ color: "red" }}>
                  {r}
                </div>
              ))}
            </div>
          ))}

          {/* CENTRAL SERVER */}
          <h2>Final Fake Reviews (Central Server)</h2>
          {result.finalFake.length === 0 && <p>No fake reviews</p>}
          {result.finalFake.map((r, i) => (
            <div key={i} style={{ color: "red", fontWeight: "bold" }}>
              {r}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;