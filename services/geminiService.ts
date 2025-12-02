import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Topic, GameType, GeneratedContent } from '../types';

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

const MODEL_NAME = 'gemini-2.5-flash';

// Schemas
const activitySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    activities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          definition: { type: Type.STRING },
          interactiveQuestion: { type: Type.STRING },
          answer: { type: Type.STRING }
        },
        required: ['title', 'definition', 'interactiveQuestion', 'answer']
      }
    }
  }
};

const quizSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          options: { type: Type.ARRAY, items: { type: Type.STRING } },
          correctAnswer: { type: Type.INTEGER, description: "Index of the correct option (0-3)" },
          explanation: { type: Type.STRING }
        },
        required: ['question', 'options', 'correctAnswer', 'explanation']
      }
    }
  }
};

const hangmanSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    words: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          word: { type: Type.STRING },
          hint: { type: Type.STRING }
        },
        required: ['word', 'hint']
      }
    }
  }
};

const familyFeudSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    gameData: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING },
          answers: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING },
                points: { type: Type.INTEGER }
              }
            }
          }
        }
      }
    }
  }
};

const jeopardySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    categories: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                points: { type: Type.INTEGER },
                question: { type: Type.STRING },
                answer: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  }
};

export const generateActivities = async (topic: Topic): Promise<GeneratedContent> => {
  const ai = getAiClient();
  const prompt = `Genera 10 actividades educativas interactivas sobre el tema: ${topic}. 
  Para cada actividad, incluye un título, una definición clara del concepto, una pregunta corta para reflexionar y la respuesta esperada.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: activitySchema
    }
  });

  const json = JSON.parse(response.text || "{}");
  return { activities: json.activities };
};

export const generateQuiz = async (topic: Topic): Promise<GeneratedContent> => {
  const ai = getAiClient();
  const prompt = `Genera un quiz de 20 preguntas de opción múltiple sobre el tema: ${topic}. 
  Cada pregunta debe tener 4 opciones y una sola respuesta correcta.`;

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: quizSchema
    }
  });

  const json = JSON.parse(response.text || "{}");
  return { quiz: json.questions };
};

export const generateGameData = async (topic: Topic, gameType: GameType): Promise<GeneratedContent> => {
  const ai = getAiClient();
  let prompt = "";
  let schema = quizSchema; // Default fallback

  if (gameType === GameType.HANGMAN) {
    prompt = `Genera 15 palabras o conceptos clave relacionados con ${topic} para un juego de ahorcado. Incluye una pista para cada palabra.`;
    schema = hangmanSchema;
  } else if (gameType === GameType.TICTACTOE) {
    prompt = `Genera 10 preguntas de opción múltiple cortas sobre ${topic} para un juego de tic-tac-toe (tres en raya).`;
    schema = quizSchema; // Reuse quiz schema
  } else if (gameType === GameType.FAMILY_FEUD) {
    prompt = `Genera 5 rondas para un juego estilo '100 Científicos Dicen' sobre ${topic}. 
    Para cada ronda, da una pregunta (ej. 'Menciona una parte del microscopio') y 4-6 respuestas populares con sus puntajes simulados (suma 100).`;
    schema = familyFeudSchema;
  } else if (gameType === GameType.JEOPARDY) {
    prompt = `Genera un tablero de Jeopardy simple con 5 categorías sobre ${topic}. 
    Cada categoría debe tener 3 preguntas con valores 100, 200, 300.`;
    schema = jeopardySchema;
  }

  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: schema
    }
  });

  const json = JSON.parse(response.text || "{}");

  if (gameType === GameType.HANGMAN) return { hangmanWords: json.words };
  if (gameType === GameType.TICTACTOE) return { ticTacToeQuestions: json.questions };
  if (gameType === GameType.FAMILY_FEUD) return { familyFeud: json.gameData };
  if (gameType === GameType.JEOPARDY) return { jeopardy: json.categories };
  
  return {};
};
