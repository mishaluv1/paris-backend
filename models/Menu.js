const mongoose = require("mongoose");

const MenuSchema = new mongoose.Schema({
 name:String,
 description:String,
 price:Number,
 category:String,
 image:String
},{ collection:"menuItems" });

const Menu = mongoose.model("menuItems", menuSchema);