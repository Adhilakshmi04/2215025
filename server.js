const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const crypto = require("crypto");

const app = express();
app.use(express.json());
app.use(cors());
mongoose.connect("mongodb://127.0.0.1:27017/urlshortener", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.error("MongoDB connection error:", err));

const urlSchema = new mongoose.Schema({
  code: String,
  original: String,
  expiry: Date,
  clicks: [{ time: Date, referrer: String }],
});
const Url = mongoose.model("Url", urlSchema);

const logSchema = new mongoose.Schema({
  method: String,
  url: String,
  status: Number,
  timestamp: { type: Date, default: Date.now }
});
const Log = mongoose.model("Log", logSchema);

app.use(async (req, res, next) => {
  res.on("finish", async () => {
    try {
      await Log.create({
        method: req.method,
        url: req.originalUrl,
        status: res.statusCode,
      });
    } catch (err) {
      console.error("Error saving log:", err);
    }
  });
  next();
});
app.post("/shorturls", async (req, res) => {
  const { url, validity = 30, shortcode } = req.body;
  if (!url) return res.status(400).json({ error: "URL is required" });

  let code = shortcode || crypto.randomBytes(3).toString("hex");
  let expiry = new Date(Date.now() + validity * 60000);

  const newUrl = new Url({
    code,
    original: url,
    expiry,
    clicks: [],
  });

  await newUrl.save();

  res.status(201).json({
    shortLink: `http://localhost:5000/${code}`,
    expiry,
  });
});
app.get("/shorturls/:code", async (req, res) => {
  const { code } = req.params;
  const data = await Url.findOne({ code });

  if (!data) return res.status(404).json({ error: "Not found" });

  res.json({
    original: data.original,
    expiry: data.expiry,
    clicks: data.clicks.length,
    clickDetails: data.clicks,
  });
});
app.get("/:code", async (req, res) => {
  const { code } = req.params;
  const data = await Url.findOne({ code });

  if (!data) return res.status(404).send("Short URL not found");
  if (new Date() > data.expiry) return res.status(410).send("Expired");

  data.clicks.push({
    time: new Date(),
    referrer: req.get("Referrer") || "Direct",
  });

  await data.save();
  res.redirect(data.original);
});
app.get("/logs", async (req, res) => {
  const logs = await Log.find().sort({ timestamp: -1 });
  res.json(logs);
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
