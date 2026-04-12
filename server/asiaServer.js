const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const REGION = "Asia";

const negativeWords = [
  "bad", "worse", "worst",
  "awful", "terrible", "poor",
  "horrible", "useless", "waste"
];

// classify into GOOD or BAD
function classify(text) {
  if (!text || typeof text !== "string") return "good";

  const clean = text.toLowerCase();

  return negativeWords.some(w => clean.includes(w))
    ? "bad"
    : "good";
}

app.post('/process', async (req, res) => {
  try {
    const { reviews } = req.body;

    console.log(REGION, "received:", reviews);

    if (!Array.isArray(reviews)) {
      return res.status(400).json({ error: "Reviews must be array" });
    }

    let goodReviews = [];
    let badReviews = [];

    // Step 1: classification
    reviews.forEach(r => {
      const type = classify(r);

      if (type === "bad") badReviews.push(r);
      else goodReviews.push(r);
    });

    const total = reviews.length || 1;

    // Step 2: probabilities
    const pGood = goodReviews.length / total;
    const pBad = badReviews.length / total;

    let accepted = [];
    let flagged = [];

    // Step 3: majority decision
    if (pBad > pGood) {
      accepted = badReviews;
      flagged = goodReviews;
    } else {
      accepted = goodReviews;
      flagged = badReviews;
    }

    console.log("Decision:", {
      good: goodReviews.length,
      bad: badReviews.length
    });

    // Step 4: send flagged to central server
    try {
      await fetch('http://localhost:5000/collect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          region: REGION,
          fakeReviews: flagged
        })
      });
    } catch (err) {
      console.error("Central connection error:", err.message);
    }

    res.json({
      region: REGION,
      goodCount: goodReviews.length,
      badCount: badReviews.length,
      probability: {
        good: pGood,
        bad: pBad
      },
      accepted,
      flagged
    });

  } catch (err) {
    console.error("Asia error:", err);
    res.status(500).json({ error: "Asia server failed" });
  }
});

app.listen(5001, () => {
  console.log("Asia Server running on port 5001");
});