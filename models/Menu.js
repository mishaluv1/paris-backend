const mongoose = require("mongoose");

const MenuSchema = new mongoose.Schema({
 name:String,
 description:String,
 price:Number,
 category:String,
 image:String
},{ collection:"menuitems" });

module.exports = mongoose.model("Menu", menuSchema, "menuitems");