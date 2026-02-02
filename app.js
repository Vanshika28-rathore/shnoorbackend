const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// test route
app.get("/test", (req, res) => {
  res.json({ ok: true });
});

// certificate routes
const certificateRoutes = require("./routes/certificateRoutes");
app.use("/api/certificate", certificateRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});