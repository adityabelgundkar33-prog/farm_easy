const BASE_URL = "https://api.openweathermap.org/data/2.5";

// Calls the OpenWeather API. Throws an error with a friendly message on failure.
const callOpenWeather = async (endpoint, city) => {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    throw new Error("OPENWEATHER_API_KEY is not configured");
  }

  const url = `${BASE_URL}/${endpoint}?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`;

  const response = await fetch(url);

  // OpenWeather returns 404 for unknown cities
  if (response.status === 404) {
    const err = new Error("City not found");
    err.code = 404;
    throw err;
  }

  if (!response.ok) {
    throw new Error(`Weather service error (status ${response.status})`);
  }

  return response.json();
};

// Simplify OpenWeather's response into the fields our app needs
const simplify = (entry) => ({
  temperature: entry.main.temp, // °C (units=metric)
  feelsLike: entry.main.feels_like,
  humidity: entry.main.humidity, // %
  weather: entry.weather[0].main, // e.g. "Clear", "Rain"
  description: entry.weather[0].description,
  windSpeed: entry.wind.speed, // m/s
});

// @route   GET /api/weather/current?city=Pune
// @desc    Get current weather for a city
// @access  Private
const getCurrentWeather = async (req, res) => {
  try {
    const city = (req.query.city || "").trim();

    if (!city) {
      return res.status(400).json({
        status: "error",
        message: "City name is required (use ?city=CityName)",
      });
    }

    const data = await callOpenWeather("weather", city);

    res.status(200).json({
      status: "success",
      data: {
        city: data.name,
        country: data.sys.country,
        ...simplify(data),
      },
    });
  } catch (error) {
    if (error.code === 404) {
      return res.status(404).json({ status: "error", message: error.message });
    }
    console.error("Weather error:", error.message);
    res.status(502).json({
      status: "error",
      message: "Unable to fetch weather data right now",
    });
  }
};

// @route   GET /api/weather/forecast?city=Pune
// @desc    Get 5-day / 3-hour interval forecast for a city
// @access  Private
const getForecast = async (req, res) => {
  try {
    const city = (req.query.city || "").trim();

    if (!city) {
      return res.status(400).json({
        status: "error",
        message: "City name is required (use ?city=CityName)",
      });
    }

    const data = await callOpenWeather("forecast", city);

    res.status(200).json({
      status: "success",
      data: {
        city: data.city.name,
        country: data.city.country,
        forecast: data.list.map((entry) => ({
          dateTime: entry.dt_txt, // e.g. "2026-12-20 12:00:00"
          ...simplify(entry),
        })),
      },
    });
  } catch (error) {
    if (error.code === 404) {
      return res.status(404).json({ status: "error", message: error.message });
    }
    console.error("Forecast error:", error.message);
    res.status(502).json({
      status: "error",
      message: "Unable to fetch forecast data right now",
    });
  }
};

module.exports = { getCurrentWeather, getForecast };
