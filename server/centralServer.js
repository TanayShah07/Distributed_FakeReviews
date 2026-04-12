const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

let collectedFakeReviews = [];

/*
  Collect flagged reviews from region servers
*/
app.post('/collect', (req, res) => {
  try {
    const { region, fakeReviews } = req.body;

    if (!region || !Array.isArray(fakeReviews)) {
      return res.status(400).json({ error: "Invalid data format" });
    }

    fakeReviews.forEach(r => {
      collectedFakeReviews.push({
        review: r,
        region
      });
    });

    res.json({ message: "Received from " + region });

  } catch (err) {
    console.error("Central error:", err);
    res.status(500).json({ error: "Central server failed" });
  }
});

/*
  Send aggregated fake reviews
*/
app.get('/results', (req, res) => {
  res.json({
    finalFake: collectedFakeReviews
  });
});

/*
  Reset before new run
*/
app.post('/reset', (req, res) => {
  collectedFakeReviews = [];
  res.json({ message: "Reset done" });
});

app.listen(5000, () => {
  console.log("Central Server running on port 5000");
});