import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({});

async function testAllModels() {
  const models = [
    'gemini-flash-latest',
    'gemini-pro-latest',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash'
  ];
  const largeText = "Hello ".repeat(5000);

  for (const model of models) {
    try {
      console.log(`\nTesting ${model}...`);
      const response = await ai.models.generateContent({
        model: model,
        contents: largeText + "\nSummarize this in JSON.",
        config: {
          systemInstruction: "You are a helpful assistant.",
          responseMimeType: "application/json",
        }
      });
      console.log(`SUCCESS: ${model} works!`);
    } catch (error) {
      console.log(`FAILED: ${model} -> ${error.status} ${error.message.substring(0, 80)}`);
    }
  }
}

testAllModels();
