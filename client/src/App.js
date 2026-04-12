import { useState } from "react";

function App() {
  const [text, setText] = useState("");
  const [region, setRegion] = useState("Asia");
  const [reviews, setReviews] = useState([]);
  const [result, setResult] = useState(null);

  // Add review with selected region
  const addReview = () => {
    if (text.trim() === "") return;

    setReviews([...reviews, { text, region }]);
    setText("");
  };

  // Distributed analysis
  const handleAnalyze = async () => {
    if (reviews.length === 0) {
      alert("Add at least one review");
      return;
    }

    try {
      // Step 1: Reset central server
      await fetch("http://localhost:5000/reset", {
        method: "POST",
      });

      // Step 2: Group reviews by region
      const regionMap = {};

      reviews.forEach((r) => {
        if (!regionMap[r.region]) {
          regionMap[r.region] = [];
        }
        regionMap[r.region].push(r.text);
      });

      // Step 3: Send to respective regional servers
      const responses = [];

      for (let region in regionMap) {
        let url = "";

        if (region === "Asia") {
          url = "http://localhost:5001/process";
        } else if (region === "Europe") {
          url = "http://localhost:5002/process";
        } else {
          // North America + South America → America server
          url = "http://localhost:5003/process";
        }

        const res = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reviews: regionMap[region],
          }),
        });

        const data = await res.json();
        responses.push(data);
      }

      // Step 4: Fetch aggregated results from central server
      const finalRes = await fetch("http://localhost:5000/results");
      const finalData = await finalRes.json();

      // Step 5: Update UI
      setResult({
        nodes: responses,
        finalFake: finalData.finalFake,
      });

    } catch (err) {
      console.error("Error:", err);
      alert("Make sure all servers are running");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>Distributed Fake Review Detection</h1>

      {/* Input */}
      <input
        type="text"
        placeholder="Enter review"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />

      {/* Region Dropdown */}
      <select value={region} onChange={(e) => setRegion(e.target.value)}>
        <option>Asia</option>
        <option>America</option>
        <option>Europe</option>
      </select>

      <br /><br />

      {/* Buttons */}
      <button onClick={addReview}>Add New Review</button>
      <button onClick={handleAnalyze} style={{ marginLeft: 10 }}>
        Analyze
      </button>

      {/* All Reviews */}
      <h2>All Reviews</h2>
      {reviews.length === 0 && <p>No reviews added yet</p>}

      {reviews.map((r, i) => (
        <div key={i}>
          {r.text} ({r.region})
        </div>
      ))}

      {/* Results */}
      {result && (
        <div>
          <h2>Regional Servers Output</h2>

          {result.nodes.map((node, i) => (
            <div
              key={i}
              style={{
                border: "1px solid gray",
                margin: 10,
                padding: 10,
              }}
            >
              <h3>{node.region} Server</h3>

              {/* Accepted */}
              <p><b>Accepted (Real):</b></p>
              {node.accepted.length === 0 && <p>None</p>}
              {node.accepted.map((r, i) => (
                <div key={i} style={{ color: "green" }}>
                  {r}
                </div>
              ))}

              {/* Flagged */}
              <p><b>Flagged (Fake):</b></p>
              {node.flagged.length === 0 && <p>None</p>}
              {node.flagged.map((r, i) => (
                <div key={i} style={{ color: "red" }}>
                  {r}
                </div>
              ))}
            </div>
          ))}

          {/* Central Server Output */}
          <h2>Central Server (Aggregated Fake Reviews)</h2>

          {result.finalFake.length === 0 && <p>No fake reviews</p>}

          {result.finalFake.map((r, i) => (
            <div key={i} style={{ color: "red", fontWeight: "bold" }}>
              {r.review} ({r.region})
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;