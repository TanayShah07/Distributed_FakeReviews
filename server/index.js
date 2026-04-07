const express = require('express');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());

// 🔥 Keywords (includes bad/worse/worst)
const keywords = [
  "fake", "scam", "fraud",
  "bad", "worse", "worst",
  "terrible", "awful", "poor",
  "horrible", "useless", "waste"
];

// 🔥 Detection function
function isFake(text) {
  const clean = text.toLowerCase();
  return keywords.some(k => clean.includes(k));
}

// 🔥 Node processing (REGION-WISE)
function processNode(region, reviews) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const accepted = [];
      const flagged = [];

      reviews.forEach((review) => {
        const text = review.text; // ✅ FIX: always use review.text

        if (isFake(text)) {
          flagged.push(text);
        } else {
          accepted.push(text);
        }
      });

      resolve({
        region,       // ✅ important for frontend
        accepted,
        flagged
      });
    }, 500);
  });
}

// 🔥 API ROUTE
app.post('/analyze', async (req, res) => {
  const { reviews } = req.body;

  // 🔥 STEP 1: GROUP BY REGION
  const regionMap = {};

  reviews.forEach((r) => {
    if (!regionMap[r.region]) {
      regionMap[r.region] = [];
    }
    regionMap[r.region].push(r);
  });

  // 🔥 STEP 2: PROCESS EACH REGION AS NODE
  const results = await Promise.all(
    Object.keys(regionMap).map((region) =>
      processNode(region, regionMap[region])
    )
  );

  // 🔥 STEP 3: AGGREGATION
  let allFlagged = [];
  results.forEach((node) => {
    allFlagged = [...allFlagged, ...node.flagged];
  });

  // 🔥 STEP 4: CENTRAL DECISION
  const finalFake = [...new Set(allFlagged)];

  res.json({
    nodes: results,
    finalFake
  });
});

// 🚀 START SERVER
app.listen(5000, () => {
  console.log("🚀 Server running on port 5000");
});