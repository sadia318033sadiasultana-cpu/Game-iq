import { GoogleGenAI, Type, Schema } from "@google/genai";
import { PuzzleData } from '../types';

// Fallback puzzles in case of API failure or rate limits
const FALLBACK_PUZZLES: PuzzleData[] = [
  {
    question: "Which number comes next in the series: 2, 6, 12, 20, 30, ...?",
    options: ["40", "42", "38", "44"],
    correctAnswerIndex: 1,
    explanation: "The pattern is n(n+1). 1*2=2, 2*3=6, 3*4=12, 4*5=20, 5*6=30. Next is 6*7=42.",
    difficulty: "Medium",
    category: "Math"
  },
  {
    question: "If all Bloops are Razzies and some Razzies are Zuzus, which of the following MUST be true?",
    options: ["All Bloops are Zuzus", "Some Zuzus are Bloops", "Some Razzies are Bloops", "No Zuzus are Bloops"],
    correctAnswerIndex: 2,
    explanation: "Since all Bloops are Razzies, the group of Bloops is contained entirely within Razzies. Therefore, some Razzies (specifically the ones that are Bloops) are Bloops.",
    difficulty: "Hard",
    category: "Logic"
  },
  {
    question: "Select the odd one out.",
    options: ["Triangle", "Square", "Circle", "Rectangle"],
    correctAnswerIndex: 2,
    explanation: "The Circle is the only shape without straight lines or corners.",
    difficulty: "Easy",
    category: "Pattern"
  }
];

export const generatePuzzle = async (difficulty: string = 'Medium'): Promise<PuzzleData> => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("No API Key found, using fallback puzzle.");
    return FALLBACK_PUZZLES[Math.floor(Math.random() * FALLBACK_PUZZLES.length)];
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const responseSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        question: { type: Type.STRING },
        options: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "Exactly 4 options"
        },
        correctAnswerIndex: { 
          type: Type.INTEGER, 
          description: "0-based index of the correct option (0, 1, 2, or 3)"
        },
        explanation: { type: Type.STRING },
        difficulty: { type: Type.STRING, enum: ["Easy", "Medium", "Hard"] },
        category: { type: Type.STRING, enum: ["Logic", "Math", "Pattern", "Spatial"] }
      },
      required: ["question", "options", "correctAnswerIndex", "explanation", "difficulty", "category"]
    };

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a unique, single multiple-choice IQ test question. 
      Difficulty: ${difficulty}. 
      The question should test logic, pattern recognition, math sequence, or spatial reasoning.
      Ensure the question is concise and the 4 options are distinct.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8 // High creativity for varied puzzles
      }
    });

    if (response.text) {
      const puzzle = JSON.parse(response.text) as PuzzleData;
      return puzzle;
    }
    
    throw new Error("Empty response from Gemini");

  } catch (error) {
    console.error("Failed to generate puzzle:", error);
    return FALLBACK_PUZZLES[Math.floor(Math.random() * FALLBACK_PUZZLES.length)];
  }
};
