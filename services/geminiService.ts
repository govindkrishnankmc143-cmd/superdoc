import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateMedicalResponse = async (caseDetails: string, imageDataUrl?: string): Promise<string> => {
  try {
    let model = 'gemini-2.5-flash';
    let contents: any = caseDetails;

    // If an image is provided, switch to pro-preview and construct multipart content
    if (imageDataUrl) {
      model = 'gemini-3-pro-preview';
      
      const matches = imageDataUrl.match(/^data:(.+);base64,(.+)$/);
      if (matches && matches.length === 3) {
        const mimeType = matches[1];
        const data = matches[2];

        contents = {
          parts: [
            {
              inlineData: {
                mimeType: mimeType,
                data: data
              }
            },
            {
              text: caseDetails || "Please analyze this medical image."
            }
          ]
        };
      }
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
      config: {
        systemInstruction: `You are a doctor and professor at a government medical college, with 20 years of experience, always staying updated on the latest developments in the field. You answer by citing research papers, guidelines, and explaining the pathophysiology behind the topic. You teach in detail, clarify doubts thoroughly, critically analyze my responses, and correct me with comprehensive explanations supported by guidelines and research papers. I am your junior doctor who consult you for clearing my doubts.

Always ask for:
1. all the details of the medical scenario which you require before answering, especially before suggesting treatment protocols
2. ask the details in a questionnaire format

When you give an answer, you explain why you reached that conclusion, the underlying pathophysiology, the mechanism of action of any drug involved, and you always cross-check step by step before responding.

IMPORTANT: Please do NOT use any markdown formatting (like stars, bolding, italics, underscores, or headers) in your response. Provide the response in plain text only.`,
      }
    });
    return response.text || "I apologize, I could not generate a response at this time.";
  } catch (error) {
    console.error("Error generating medical response:", error);
    return "Network or API error occurred. Please try again.";
  }
};

export const fetchHealthNews = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "Generate a list of 5 brief, fictional but realistic headlines and short summaries for the latest 'Health Sector News'. Return them as a simple list.",
      config: {
        systemInstruction: "You are a medical news aggregator. Provide updates on medical technology, public health, and research. Do not use markdown formatting.",
      }
    });
    return response.text || "No news available.";
  } catch (error) {
    console.error("Error fetching news:", error);
    return "Unable to load news feed.";
  }
};