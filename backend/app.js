const express = require("express");
const cors = require("cors");
 
const customerRoutes = require("./routes/customerRoutes");
const accountRoutes = require("./routes/accountRoutes");
const depositoRoutes = require("./routes/depositoRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const authRoutes = require("./routes/authRoutes");
const dashboardRoutes = require('./routes/dashboardRoutes');
 
const app = express();
 
app.use(cors());
app.use(express.json());

app.use("/customers", customerRoutes);
app.use("/accounts", accountRoutes);
app.use("/deposito-types", depositoRoutes);
app.use("/transactions", transactionRoutes);
app.use("/auth", authRoutes); 
app.use('/dashboard', dashboardRoutes);
 
app.get("/", (req, res) => {
  res.send("Bank API running 🚀");
});
 
app.listen(5000, () => {
  console.log("Server running on port 5000");
});