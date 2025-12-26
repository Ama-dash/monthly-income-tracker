const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const PDFDocument = require("pdfkit");

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect("mongodb://mongo:27017/moneydb");

const SECRET = "secret123";

const User = mongoose.model("User", new mongoose.Schema({
  username: String,
  password: String
}));

const Record = mongoose.model("Record", new mongoose.Schema({
  userId: String,
  type: String,
  amount: Number,
  month: String
}));

// Register
app.post("/register", async (req, res) => {
  const hashed = await bcrypt.hash(req.body.password, 10);
  await User.create({ username: req.body.username, password: hashed });
  res.json({ message: "Registered successfully" });
});

// Login
app.post("/login", async (req, res) => {
  const user = await User.findOne({ username: req.body.username });
  if (!user) return res.status(400).json({ error: "User not found" });

  const ok = await bcrypt.compare(req.body.password, user.password);
  if (!ok) return res.status(400).json({ error: "Wrong password" });

  const token = jwt.sign({ id: user._id }, SECRET);
  res.json({ token });
});

// Add record
app.post("/record", async (req, res) => {
  const data = jwt.verify(req.headers.authorization, SECRET);
  await Record.create({ ...req.body, userId: data.id });
  res.json({ message: "Saved" });
});

// Get summary
app.get("/summary/:month", async (req, res) => {
  const data = jwt.verify(req.headers.authorization, SECRET);
  const records = await Record.find({ userId: data.id, month: req.params.month });

  let income = 0, expense = 0;
  records.forEach(r => r.type === "income" ? income += r.amount : expense += r.amount);

  res.json({ income, expense, balance: income - expense });
});

// Export PDF
app.get("/export/:month", async (req, res) => {
  const data = jwt.verify(req.headers.authorization, SECRET);
  const records = await Record.find({ userId: data.id, month: req.params.month });

  let income = 0, expense = 0;
  records.forEach(r => r.type === "income" ? income += r.amount : expense += r.amount);

  const doc = new PDFDocument();
  res.setHeader("Content-Type", "application/pdf");
  doc.pipe(res);
  doc.text("Monthly Finance Report");
  doc.text(`Income: ${income}`);
  doc.text(`Expense: ${expense}`);
  doc.text(`Balance: ${income - expense}`);
  doc.end();
});

app.listen(5000, () => console.log("Backend running on 5000"));
