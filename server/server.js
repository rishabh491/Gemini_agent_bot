import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());


const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);


app.post("/chat", async (req, res) => {
  try {
    const { prompt, history } = req.body;

    // Convert history to Gemini format
    const chatHistory = history.map((msg) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }],
    }));

    // Add the new prompt as the latest user message
    chatHistory.push({
      role: "user",
      parts: [{ text: prompt }],
    });

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // Send the whole history
    const result = await model.generateContent({
      contents: chatHistory,
    });

    res.json({ reply: result.response.text() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong" });
  }
});


app.listen(5000, () => console.log("Server running on http://localhost:5000"));
