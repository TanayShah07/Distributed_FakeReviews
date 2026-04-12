const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const REGION = "America";

const negativeWords = [
  "bad", "worse", "worst",
  "awful", "terrible", "poor",
  "horrible", "useless", "waste"
];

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

    if (!Array.isArray(reviews)) {
      return res.status(400).json({ error: "Reviews must be array" });
    }

    let goodReviews = [];
    let badReviews = [];

    reviews.forEach(r => {
      const type = classify(r);

      if (type === "bad") badReviews.push(r);
      else goodReviews.push(r);
    });

    const total = reviews.length || 1;

    const pGood = goodReviews.length / total;
    const pBad = badReviews.length / total;

    let accepted = [];
    let flagged = [];

    if (pBad > pGood) {
      accepted = badReviews;
      flagged = goodReviews;
    } else {
      accepted = goodReviews;
      flagged = badReviews;
    }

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
      console.error("Central error:", err.message);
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
    console.error("America error:", err);
    res.status(500).json({ error: "America server failed" });
  }
});

app.listen(5003, () => {
  console.log("America Server running on port 5003");
});