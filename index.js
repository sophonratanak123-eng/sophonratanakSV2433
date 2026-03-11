const express = require('express');
require('dotenv').config();
const axios = require('axios');
const app = express();
const path = require('path');
const bodyParser= require("body-parser");
const fs= require("fs");
const FormData= require("form-data");

// Data support text UNICODE
app.use(bodyParser.urlencoded({ extended: true}));
app.use(bodyParser.json());

// Access to Public Folder
app.use(express.static(path.join(__dirname, 'public')));

// Get Welcome to Nodejs
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Check Verification BOT_TOKEN and CHAT_ID
if (!process.env.BOT_TOKEN || !process.env.CHAT_ID) {
  console.log("Invalid BOT_TOKEN or CHAT_ID");
  process.exit(1);
}else {
  console.log("BOT_TOKEN and CHAT_ID Load successfully");
  console.log(`BOT_TOKEN: ${process.env.BOT_TOKEN}`);
  console.log(`CHAT_ID: ${process.env.CHAT_ID}`);
}

// Check Connection Telegram BOT
async function checkTelegram() {
  try {
    const response = await axios.get(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/getMe`);
    if (response.data.ok) {
      console.log("Telegram Bot connected successfully!:");
      console.log("Bot Name:", response.data.result.username);
    }
    await axios.post(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
      chat_id: process.env.CHAT_ID,
      text: "Welcome to Telegram BOT using Nodejs!",
    });
    console.log("Test message sent to Telegram successfully!");
  } catch (error) {
    console.log("Nodejs cannot connected to Telegram Bot:", error.message);
  }
}
// 📸 Function to send image to Telegram (FIXED VERSION)
async function sendImageToTelegram(imagePath, caption = "") {
  try {
    // Get the absolute file path
    const absolutePath = path.join(__dirname, "public", imagePath);

    // Check if file exists
    if (!fs.existsSync(absolutePath)) {
      console.log("❌ Image file not found:", absolutePath);
      return { success: false, message: "Image file not found" };
    }

    // Create form data
    const formData = new FormData();
    formData.append("chat_id", process.env.CHAT_ID);
    formData.append("photo", fs.createReadStream(absolutePath));
    formData.append("caption", caption);

    // Send photo using multipart/form-data
    const response = await axios.post(
      `https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendPhoto`,
      formData,
      {
        headers: formData.getHeaders(),
      },
    );
    if (response.data.ok) {
      console.log("✅ Image sent to Telegram successfully!");
      return { success: true, message: "Image sent successfully" };
    } else {
      console.log("❌ Failed to send image:", response.data);
      return { success: false, message: "Failed to send image" };
    }
  } catch (error) {
    console.log(
      "❌ Error sending image:",
      error.response?.data || error.message,
    );
    return { success: false, message: "Failed to send image" };
  }
}

// 📸 Function to send multiple images to Telegram
async function sendMultipleImagesToTelegram(images, caption = "") {
  try {
    const media = [];

    images.forEach((img, index) => {
      media.push({
        type: "photo",
        media: `attach://${img.name}`,
        caption: index === 0 ? caption : undefined,
      });
    });

    const formData = new FormData();
    formData.append("chat_id", process.env.CHAT_ID);
    formData.append("media", JSON.stringify(media));

    images.forEach((img) => {
      const absolutePath = path.join(__dirname, "public", img.path);
      formData.append(img.name, fs.createReadStream(absolutePath));
    });

    const response = await axios.post(
      `https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMediaGroup`,
      formData,
      { headers: formData.getHeaders() },
    );

    if (response.data.ok) {
      console.log("✅ Multiple images sent successfully!");
      return { success: true };
    } else {
      console.log("❌ Failed:", response.data);
      return { success: false };
    }
  } catch (error) {
    console.log("❌ Error:", error.response?.data || error.message);
    return { success: false };
  }
}



// Call function checkTelegram
checkTelegram();


app.post("/send", async(req, res) => {
  const { fullname, email, position, description } = req.body;
  const message = `*SENT NOTIFICATION*\nfullname: ${fullname}\nemail: ${email}\nposition: ${position}\ndescription: ${description}`;
  
  try {
    await axios.post(`https://api.telegram.org/bot${process.env.BOT_TOKEN}/sendMessage`, {
      chat_id: process.env.CHAT_ID,
      text: message,
      parse_mode: "Markdown",
    });
    // Create Function sent text & images
    // await sendImageToTelegram(
    //   "/Images/3.jpg",
    //   "Thanks for sent your images.");

// Create function send text and mutilple images
await sendMultipleImagesToTelegram(
  [
    {name: "image1", path:"/Images/1.jpg"},
    {name: "image2", path:"/Images/2.jpg"},
    {name: "image3", path:"/Images/3.jpg"}
  ],
  "🥵Thanks for send mutiple images to telegram.🥵",
);

    return res.send("Input text on form sent to telegram successfully!");
  } catch (error) {
    console.error("Telegram Error:", error.response?.data || error.message);
    res.status(500).json({ success: false, message: "Message sent to telegram error!" });
  }
});

module.exports = app;