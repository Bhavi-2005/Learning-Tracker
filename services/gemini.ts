
import { GoogleGenAI, Type } from "@google/genai";
import { DailyTask, QuizQuestion, Flashcard, SubTask } from "../types";

// Helper to get a fresh AI instance
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService = {
  // Uses Pro for complex pedagogical structuring
  generateRoadmap: async (role: string, hoursPerDay: number, duration: string): Promise<DailyTask[]> => {
    const ai = getAI();
    const prompt = `Generate a high-fidelity beginner-friendly learning roadmap for a person aiming to become a ${role}. 
    The roadmap must span exactly ${duration}. 
    User has ${hoursPerDay} hours available/day. 
    Provide tasks for each day. For each task, provide 3 sub-tasks: Theory, Practice, and Project. 
    Explain concepts in simple terms suitable for absolute beginners.
    Return as a JSON list of objects matching the schema.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              dayNumber: { type: Type.INTEGER },
              topic: { type: Type.STRING },
              subTasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["title", "description"]
                }
              },
              estimatedTime: { type: Type.INTEGER }
            },
            required: ["dayNumber", "topic", "subTasks", "estimatedTime"]
          }
        }
      }
    });

    const rawTasks = JSON.parse(response.text || '[]');
    return rawTasks.map((t: any, idx: number) => ({
      ...t,
      id: `task-${idx}-${Date.now()}`,
      status: 'pending',
      subTasks: t.subTasks.map((st: any, sIdx: number) => ({
        id: `st-${idx}-${sIdx}-${Date.now()}`,
        title: st.title,
        description: st.description,
        isCompleted: false
      }))
    }));
  },

  generateQuiz: async (dayTopic: string, subtasks: SubTask[]): Promise<QuizQuestion[]> => {
    const ai = getAI();
    
    // Create an extremely detailed context from all available subtask notes
    const materialContext = subtasks.map(st => 
      `NODE TITLE: ${st.title}
       EXPECTED GOAL: ${st.description}
       STUDY CONTENT/NOTES: ${st.notes || 'User did not generate specific notes, base on general beginners concepts of this subtask.'}`
    ).join('\n\n---\n\n');

    const prompt = `Act as an expert pedagogical assessor. 
    Your mission: Generate a 10-question Multiple Choice Quiz for the topic "${dayTopic}".
    
    CRITICAL CONSTRAINT: 
    The quiz questions must be based EXCLUSIVELY on the STUDY CONTENT/NOTES provided below. 
    If specific examples or analogies are mentioned in the notes, use them in the questions. 
    Do not use outside general knowledge if it contradicts or is not mentioned in these notes.
    
    STUDY MATERIAL FOR TODAY:
    ${materialContext}`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } },
              correctAnswer: { type: Type.INTEGER }
            },
            required: ["question", "options", "correctAnswer"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  },

  generateSubtaskNotes: async (dayTopic: string, subtaskTitle: string, subtaskDesc: string): Promise<string> => {
    const ai = getAI();
    const prompt = `Act as a friendly, expert mentor. Provide highly READABLE and BEGINNER-FRIENDLY study notes for the concept: "${subtaskTitle}" within the theme of "${dayTopic}". 
    The goal is: "${subtaskDesc}". 
    Structure:
    - Explain the concept simply using a relatable real-world analogy.
    - Provide 3-5 bullet points of clear, actionable information.
    - Use Markdown headers (##) for major sections.
    Ensure the tone is encouraging and the text is extremely clear.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Notes synthesis failed.";
  },

  getDeepTechnicalDive: async (topic: string, context: string): Promise<string> => {
    const ai = getAI();
    const prompt = `Perform an advanced technical deep-dive into the concept of "${topic}" in the context of "${context}". 
    Explain the underlying mechanisms, common pitfalls, and expert-level best practices.
    Use clear Markdown headers (##) and structured bullet points for high readability.
    Avoid overly dense jargon without simple explanations.`;
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: { thinkingConfig: { thinkingBudget: 32768 } }
    });
    return response.text || "Deep dive failed.";
  },

  generateFlashcards: async (topic: string): Promise<Flashcard[]> => {
    const ai = getAI();
    const prompt = `Generate 5 high-impact study flashcards for the topic: "${topic}". 
    Each card should have a clear, concise question on the front and a detailed but easy-to-understand answer on the back.
    Focus on core definitions and fundamental concepts.`;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              answer: { type: Type.STRING }
            },
            required: ["question", "answer"]
          }
        }
      }
    });
    return JSON.parse(response.text || '[]');
  },

  generateReviewSummary: async (pastTopic: string, currentTopic: string): Promise<string> => {
    const ai = getAI();
    const prompt = `Synthesize a 'Memory Bridge' summary. Link the concept of "${pastTopic}" (which the user is struggling with) to the current topic of "${currentTopic}". 
    Explain how they relate and provide 3 rapid-fire review points to solidify the weak node. Use simple Markdown.`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Review session failed to initialize.";
  },

  mentorQuickChat: async (message: string, context: string): Promise<string> => {
    const ai = getAI();
    const prompt = `Helpful mentor bot grounded in learning context. Context: "${context}". User asks: "${message}". Give a helpful, beginner-friendly response.`;
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "Mentor offline.";
  }
};
