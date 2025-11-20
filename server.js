// server.js
import express from "express";
import dotenv from "dotenv";
import { getHeatwaveAlert } from "./heatwave.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5004;

app.get("/", (req, res) => {
  res.send("Heatwave Alert API is running");
});

app.get("/api/heatwave", async (req, res) => {
  const city = req.query.city;

  if (!city) {
    return res.status(400).json({ error: "City is required" });
  }

  const result = await getHeatwaveAlert(city);
  res.json(result);
});

app.listen(PORT, () => {
  console.log(`Heatwave API server running on port ${PORT}`);
});
