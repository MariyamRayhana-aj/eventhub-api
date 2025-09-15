const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


// Path to events.json
const eventsFile = path.join(__dirname, "data", "events.json");

app.use(cors());
app.use(express.json());

// Helper: Read events safely
function readEvents() {
  try {
    if (!fs.existsSync(eventsFile)) {
      fs.writeFileSync(eventsFile, "[]");
    }
    const data = fs.readFileSync(eventsFile, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Error reading events.json:", error);
    return [];
  }
}

// Helper: Write events safely
function writeEvents(events) {
  try {
    fs.writeFileSync(eventsFile, JSON.stringify(events, null, 2));
  } catch (error) {
    console.error("Error writing events.json:", error);
  }
}

// POST /api/events → Create new event
app.post("/api/events", (req, res) => {
  const { title, description, date, location, maxAttendees } = req.body;

  if (!title || !date || !location || !maxAttendees) {
    return res.status(400).json({ error: "All fields except description are required." });
  }

  if (maxAttendees <= 0 || !Number.isInteger(maxAttendees)) {
    return res.status(400).json({ error: "maxAttendees must be a positive integer." });
  }

  const events = readEvents();

  const newEvent = {
    eventId: "EVT-" + Date.now(),
    title,
    description: description || "",
    date,
    location,
    maxAttendees,
    currentAttendees: 0,
    status: "upcoming"
  };

  events.push(newEvent);
  writeEvents(events);

  res.status(201).json(newEvent);
});

// GET /api/events → Get all events
app.get("/api/events", (req, res) => {
  const events = readEvents();
  res.json(events);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
