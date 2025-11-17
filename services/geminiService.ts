import { GoogleGenAI, Type } from '@google/genai';
import { Annotation } from '../types';

// Fix: Initialize GoogleGenAI client according to the coding guidelines.
// The availability of the key is an external requirement, so we use it directly.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

async function fileToGenerativePart(file: File): Promise<{ inlineData: { data: string, mimeType: string } }> {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: await base64EncodedDataPromise,
      mimeType: file.type,
    },
  };
}

export async function generateAnnotations(
  imageFile: File,
  labels: string[],
  imageDimensions: { width: number; height: number }
): Promise<Annotation[]> {
  const imagePart = await fileToGenerativePart(imageFile);
  
  // Updated prompt for higher accuracy and better label placement.
  const prompt = `
    You are an expert at creating clear and aesthetic image annotations.
    Your task is to analyze the provided image and, for each given label, determine two sets of coordinates:
    1.  **arrowEndPosition**: The precise point on the object/feature where the arrow tip should land.
    2.  **textPosition**: An ideal position for the top-left corner of the text label itself. This position should be chosen to avoid cluttering the image, overlapping with other annotations, and obscuring important details. The label should be placed in a clear space near the feature it describes.

    All coordinates must be returned as percentages of the image's total width and height (from 0.0 to 100.0).
    - Top-left corner is (x: 0, y: 0).
    - Bottom-right corner is (x: 100, y: 100).

    Labels to process: ${JSON.stringify(labels)}

    Respond ONLY with a JSON array matching the schema. Each object must contain the original label, its 'arrowEndPosition', and its 'textPosition'.
  `;
  
  // Updated schema to get both arrow and text positions from the model.
  const responseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        label: {
          type: Type.STRING,
          description: "The original text label provided in the prompt."
        },
        arrowEndPosition: {
          type: Type.OBJECT,
          description: "The coordinates where the tip of the arrow should point, precisely on the identified feature.",
          properties: {
            x: { type: Type.NUMBER, description: "The x-coordinate as a percentage (0-100)." },
            y: { type: Type.NUMBER, description: "The y-coordinate as a percentage (0-100)." }
          },
          required: ["x", "y"]
        },
        textPosition: {
            type: Type.OBJECT,
            description: "The suggested coordinates for the top-left corner of the text label. This position should be near the feature but placed thoughtfully to avoid overlapping with other labels or important parts of the image.",
            properties: {
              x: { type: Type.NUMBER, description: "The x-coordinate as a percentage (0-100)." },
              y: { type: Type.NUMBER, description: "The y-coordinate as a percentage (0-100)." }
            },
            required: ["x", "y"]
        }
      },
      required: ["label", "arrowEndPosition", "textPosition"]
    }
  };

  const result = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [imagePart, { text: prompt }] },
    config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
    }
  });

  const jsonString = result.text.trim();
  const parsedResponse = JSON.parse(jsonString);

  if (!Array.isArray(parsedResponse)) {
    throw new Error('Invalid response format from Gemini API.');
  }

  // Use the coordinates provided by the model for both arrow and text.
  return parsedResponse.map((item: any, index: number) => {
    const arrowX = (item.arrowEndPosition.x / 100) * imageDimensions.width;
    const arrowY = (item.arrowEndPosition.y / 100) * imageDimensions.height;
    
    const textX = (item.textPosition.x / 100) * imageDimensions.width;
    const textY = (item.textPosition.y / 100) * imageDimensions.height;
    
    return {
      id: `gemini-${Date.now()}-${index}`,
      text: item.label,
      textPosition: { x: textX, y: textY },
      arrowEndPosition: { x: arrowX, y: arrowY },
    };
  });
}