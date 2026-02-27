const express = require("express");
const axios = require("axios");
const { PNG } = require("pngjs");
const pixelmatch = require("pixelmatch");

const app = express();
app.use(express.json());

app.post("/compare", async (req, res) => {
  try {
    const { image1, image2 } = req.body;

    if (!image1 || !image2) {
      return res.status(400).json({ error: "Both image URLs required" });
    }

    // Download images
    const img1Buffer = (await axios.get(image1, { responseType: "arraybuffer" })).data;
    const img2Buffer = (await axios.get(image2, { responseType: "arraybuffer" })).data;

    const img1 = PNG.sync.read(img1Buffer);
    const img2 = PNG.sync.read(img2Buffer);

    if (img1.width !== img2.width || img1.height !== img2.height) {
      return res.status(400).json({ error: "Images must be same size" });
    }

    const { width, height } = img1;
    const diff = new PNG({ width, height });

    const mismatch = pixelmatch(
      img1.data,
      img2.data,
      diff.data,
      width,
      height,
      { threshold: 0.1 }
    );

    const diffPercent = (mismatch / (width * height)) * 100;

    res.json({
      difference_percentage: diffPercent.toFixed(2)
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Comparison failed" });
  }
});

app.get("/", (req, res) => {
  res.send("UI Compare API Running");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
