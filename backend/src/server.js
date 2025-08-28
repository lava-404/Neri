const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const app = express();
app.use(express.json());

// CORS — set your frontend origin
const FRONTEND_ORIGIN = "http://localhost:5173";
app.use(cors({ origin: FRONTEND_ORIGIN }));


app.use('/charts-api', getChartsData);

const PORT = 5667;
app.listen(PORT, () => {
  console.log(`neri backend up on :${PORT}`);
});
