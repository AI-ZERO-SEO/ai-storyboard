import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

const ai = new GoogleGenAI({});

async function testModels() {
  const modelsToTest = [
    'gemini-2.5-flash',
    'gemini-2.5-pro',
    'gemini-2.0-flash-lite',
    'gemini-2.0-flash',
    'gemini-2.5-flash-lite',
    'gemini-pro'
  ];

  for (const model of modelsToTest) {
    try {
      console.log(`Testing model: ${model}`);
      const response = await ai.models.generateContent({
        model: model,
        contents: "Hello, just a quick test.",
      });
      console.log(`SUCCESS: ${model} -> ${response.text.substring(0, 20)}`);
      return; // Stop at first successful model
    } catch (error) {
      console.log(`FAILED: ${model} -> ${error.status} ${error.message.substring(0, 50)}`);
    }
  }
}

testModels();
