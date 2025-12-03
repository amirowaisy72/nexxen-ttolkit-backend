const express = require("express")
const cors = require("cors")
const multer = require("multer")
const nodemailer = require("nodemailer")
const connectDB = require("./config/db")
const path = require("path")
require("dotenv").config()
const WalletAddress = require("./modals/WalletAddress");

const app = express()
const PORT = process.env.PORT || 5000
connectDB()

app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST"],
        allowedHeaders: ["Content-Type"],
    })
)

app.use(express.json())

// File storage setup
const storage = multer.memoryStorage()

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 6 * 1024 * 1024 } // 4MB
})


// Nodemailer config
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
})

// POST /send-email
app.post("/send-email", upload.single("pdf"), async (req, res) => {
    try {
        const { recipientEmail, subject, body } = req.body
        const attachment = req.file

        if (!recipientEmail || !subject || !body) {
            return res.status(400).json({ success: false, message: "Missing fields" })
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: recipientEmail,
            subject,
            text: body,
            attachments: attachment
                ? [{
                    filename: attachment.originalname,
                    content: attachment.buffer,
                }]
                : [],
        }

        await transporter.sendMail(mailOptions)
        res.status(200).json({ success: true, message: "Email sent successfully" })

    } catch (error) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(413).json({ success: false, message: "File too large. Max 6MB allowed." })
        }

        console.error("Email error:", error)
        res.status(500).json({ success: false, message: "Failed to send email" })
    }
})

// POST /save-address to save the new wallet address after clearing all previous entries
app.post("/save-address", async (req, res) => {
    const { walletAddress } = req.body;

    // Check if the wallet address is provided
    if (!walletAddress || !walletAddress.trim()) {
        return res.status(400).json({ success: false, message: "Wallet address is required" });
    }

    try {
        // Delete all previous wallet addresses
        await WalletAddress.deleteMany({});

        // Create a new WalletAddress document
        const newWalletAddress = new WalletAddress({ walletAddress });

        // Save the new wallet address
        await newWalletAddress.save();

        res.status(200).json({ success: true, message: "Wallet address saved successfully!" });
    } catch (error) {
        console.error("Error saving wallet address:", error);
        res.status(500).json({ success: false, message: "Error saving wallet address" });
    }
});

// GET /get-address to fetch the saved wallet address
app.get("/get-address", async (req, res) => {
    try {
        // Find the first (and only) wallet address in the database
        const walletAddress = await WalletAddress.findOne();

        if (!walletAddress) {
            return res.status(404).json({ success: false, message: "No wallet address found" });
        }

        res.status(200).json({ success: true, walletAddress: walletAddress.walletAddress });
    } catch (error) {
        console.error("Error fetching wallet address:", error);
        res.status(500).json({ success: false, message: "Error fetching wallet address" });
    }
});



app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`)
})
