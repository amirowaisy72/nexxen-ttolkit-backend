// models/WalletAddress.js
const mongoose = require("mongoose");

// Define the schema for the WalletAddress model
const walletAddressSchema = new mongoose.Schema({
  walletAddress: { 
    type: String, 
    required: true, 
    unique: true, // Ensures no duplicate wallet addresses are saved
    trim: true // Removes extra spaces from wallet address
  },
}, { timestamps: true }); // Adds createdAt and updatedAt fields automatically

// Create the model using the schema
const WalletAddress = mongoose.model("WalletAddress", walletAddressSchema);

module.exports = WalletAddress;
