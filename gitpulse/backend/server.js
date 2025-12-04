// backend/server.js
const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const GITHUB_API_URL = "https://api.github.com/users";

// API endpoint to fetch GitHub profile data
app.get("/api/profile/:username", async (req, res) => {
  const { username } = req.params;

  try {
    // Fetch user data from GitHub
    const user = await axios.get(`${GITHUB_API_URL}/${username}`);
    const repos = await axios.get(`${GITHUB_API_URL}/${username}/repos?per_page=100`);

    // Extract top 3 languages
    const languageCounts = {};
    repos.data.forEach((repo) => {
      if (repo.language) {
        languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
      }
    });

    const topLanguages = Object.entries(languageCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([lang]) => lang);

    res.json({
      user: user.data,
      repos: repos.data,
      topLanguages,
    });
  } catch (err) {
    res.status(404).json({ error: "User not found or API error!" });
  }
});

// Start the server on port 5000
app.listen(5000, () => {
  console.log("Server running on http://localhost:5000");
});
