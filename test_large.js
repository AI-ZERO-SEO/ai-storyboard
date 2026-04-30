import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({});

async function testLargePayload() {
  const models = ['gemini-2.5-flash', 'gemini-2.5-pro', 'gemini-2.0-flash-lite', 'gemini-2.0-flash-lite-001'];
  const largeText = "Hello ".repeat(5000); // about 30,000 characters

  for (const model of models) {
    try {
      console.log(`\nTesting ${model} with large payload...`);
      const response = await ai.models.generateContent({
        model: model,
        contents: largeText + "\nSummarize this in JSON.",
        config: {
          systemInstruction: "You are a helpful assistant.",
          responseMimeType: "application/json",
        }
      });
      console.log(`SUCCESS: ${model} works!`);
      return; // Stop at first success
    } catch (error) {
      console.log(`FAILED: ${model} -> ${error.status} ${error.message.substring(0, 50)}`);
    }
  }
}

testLargePayload();
