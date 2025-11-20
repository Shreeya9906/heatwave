// heatwave.js
import axios from "axios";

// Function to calculate Heat Index (approx formula for openweather temp/humidity)
function calculateHeatIndex(tempC, humidity) {
  // Convert °C → °F
  const T = tempC * 9/5 + 32;
  const R = humidity;

  // HI formula for Fahrenheit
  const HI =
    -42.379 +
    2.04901523 * T +
    10.14333127 * R -
    0.22475541 * T * R -
    6.83783e-3 * T * T -
    5.481717e-2 * R * R +
    1.22874e-3 * T * T * R +
    8.5282e-4 * T * R * R -
    1.99e-6 * T * T * R * R;

  // Convert back to °C
  return (HI - 32) * 5/9;
}

export async function getHeatwaveAlert(city) {
  const API_KEY = process.env.OPENWEATHER_API_KEY;

  try {
    // 1. Get current weather directly
    const weatherRes = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
    );

    const data = weatherRes.data;

    const temp = data.main.temp;
    const humidity = data.main.humidity;
    const description = data.weather[0].description;

    // 2. Estimate Heat Index
    const heatIndex = calculateHeatIndex(temp, humidity);

    // ------------- HEATWAVE RULES -------------
    let level = "SAFE";
    let reasons = [];

    if (temp >= 40 || heatIndex >= 45) {
      level = "HIGH";
      if (temp >= 40) reasons.push(`Temperature extremely high (${temp}°C)`);
      if (heatIndex >= 45) reasons.push(`Heat index is dangerous (${heatIndex.toFixed(1)}°C)`);
    } 
    else if (temp >= 35 || heatIndex >= 40) {
      level = "MEDIUM";
      if (temp >= 35) reasons.push(`Temperature between 35–39°C`);
      if (heatIndex >= 40) reasons.push(`Feels extremely hot (${heatIndex.toFixed(1)}°C)`);
    }
    else if (temp >= 30) {
      level = "LOW";
      reasons.push("Warm weather conditions");
    }
    else {
      reasons.push("No heatwave indicators");
    }

    return {
      city,
      weather: {
        temperature: temp,
        humidity,
        heat_index: Number(heatIndex.toFixed(1)),
        description
      },
      heatwave_risk_level: level,
      reasons
    };

  } catch (err) {
    return {
      error: "Failed to generate heatwave alert",
      details: err.response?.data || err.message
    };
  }
}
