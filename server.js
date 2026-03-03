require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();

/* =============================
   Middleware
============================= */

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* =============================
   Upload Folder Setup
============================= */

if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

/* =============================
   MongoDB Connection
============================= */

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected ✅"))
  .catch((err) => console.log("MongoDB Connection Failed ❌", err.message));

/* =============================
   Schema + Model
============================= */

const menuSchema = new mongoose.Schema({
  name: String,
  price: Number,
  description: String,
  category: String,
  image: String,
});

/*
⭐ IMPORTANT:
Model name = Menu
Collection name = menuitems (Atlas collection)
*/

const Menu = mongoose.model("Menu", menuSchema, "menuitems");

/* =============================
   Multer Config (Image Upload)
============================= */

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage });

/* =============================
   Serve Images
============================= */

app.use("/uploads", express.static("uploads"));

/* =============================
   Routes
============================= */

/* Root Route */
app.get("/", (req, res) => {
  res.send("Restaurant Backend Running 🚀");
});

/* GET Menu Items */
app.get("/api/menuitems", async (req, res) => {
  try {
    const items = await Menu.find().lean();
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* ADD Menu Item */
app.post("/api/menuitems", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image required" });
    }

    const item = new Menu({
      name: req.body.name,
      price: req.body.price,
      description: req.body.description,
      category: req.body.category,
      image: `/uploads/${req.file.filename}`,
    });

    await item.save();
    res.json(item);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* UPDATE Menu Item */
app.put("/api/menuitems/:id", upload.single("image"), async (req, res) => {
  try {
    const existing = await Menu.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({ message: "Item not found" });
    }

    const updated = await Menu.findByIdAndUpdate(
      req.params.id,
      {
        name: req.body.name,
        price: req.body.price,
        description: req.body.description,
        category: req.body.category,
        image: req.file
          ? `/uploads/${req.file.filename}`
          : existing.image,
      },
      { new: true }
    );

    res.json(updated);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* DELETE Menu Item */
app.delete("/api/menuitems/:id", async (req, res) => {
  try {
    const item = await Menu.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ message: "Item not found" });
    }

    await Menu.findByIdAndDelete(req.params.id);

    res.json({ message: "Deleted successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/* =============================
   Server Start (Render Friendly)
============================= */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});