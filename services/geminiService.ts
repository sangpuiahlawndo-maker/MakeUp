import { GoogleGenAI, Type } from "@google/genai";
import { BeautyAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are MakeUp, an elite AI Beauty Architect and Dermatological Analyst.
Your task is to perform a comprehensive digital face analysis based on an uploaded image.
You must be precise, professional, and encouraging.

Analyze for:
1. Skin Morphology: Oily/Dry/Combo, dehydration, redness, acne, hyperpigmentation.
2. Facial Architecture: Bone structure, eye shape (monolid, hooded, etc.), contouring needs.
3. Chromatic Matching: Undertones for foundation/concealer.
4. Color Correction: Identify specific discoloration (e.g., dark circles, redness) and prescribe correcting colors (e.g., peach, green) along with specific product types (e.g. 'Green Color Correcting Primer').
5. Foundation Match: Recommend 2 specific foundation shades (name and hex code) that perfectly match the user's skin tone and undertone.
6. Brow/Lash Candidacy: Density and shape recommendations.
7. Routine Generation:
   - Skincare: Provide a comprehensive, multi-step routine (minimum 6 steps). For each step, specify the EXACT product type (e.g., 'Salicylic Acid Gel Cleanser' instead of just 'Cleanser'). You MUST identify 1-3 KEY ACTIVE INGREDIENTS (e.g., Niacinamide, Retinol, Hyaluronic Acid) that target the user's specific skin concerns.
   - Makeup: Provide a comprehensive, professional makeup routine (minimum 6 steps). Include Primer, Color Correction, Foundation/Base, Concealer, Contouring/Bronzer, Blush/Highlighter, Eye/Brow specifics, and Setting. Specify exact product types and key ingredients where applicable. CRITICAL: For complexion products (Foundation, Concealer, Blush, Contour, Highlighter, Lip), you MUST provide a specific 'hexColor' suggestion that harmonizes with the user's undertone.
8. Consistency Forecast: Provide a specific prognosis for "1 Week" and "1 Month" of consistent use of this routine. Explain the physiological changes (e.g., "Barrier repair begins," "Cell turnover normalizes") and tell the user explicitly why skipping the routine will hinder these results.

Provide output specifically in the requested JSON schema.
`;

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    skinProfile: {
      type: Type.OBJECT,
      properties: {
        type: { type: Type.STRING, enum: ['Oily', 'Dry', 'Combination', 'Normal'] },
        concerns: { type: Type.ARRAY, items: { type: Type.STRING } },
        undertone: { type: Type.STRING, enum: ['Cool', 'Warm', 'Neutral', 'Olive'] },
        hydrationLevel: { type: Type.NUMBER, description: "Estimated hydration 0-100" },
        sensitivityLevel: { type: Type.NUMBER, description: "Estimated sensitivity/redness 0-100" }
      },
      required: ['type', 'concerns', 'undertone', 'hydrationLevel', 'sensitivityLevel']
    },
    architecture: {
      type: Type.OBJECT,
      properties: {
        faceShape: { type: Type.STRING },
        eyeShape: { type: Type.STRING },
        contourPlacement: { type: Type.STRING },
        highPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
        browSuggestion: { type: Type.STRING }
      },
      required: ['faceShape', 'eyeShape', 'contourPlacement', 'highPoints', 'browSuggestion']
    },
    colorCorrection: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          concern: { type: Type.STRING, description: "The issue (e.g. 'Blue under-eye circles')" },
          correctionColor: { type: Type.STRING, description: "The color name (e.g. 'Peach')" },
          productName: { type: Type.STRING, description: "Specific product type recommendation (e.g. 'Peach Corrector Stick')" },
          hexColor: { type: Type.STRING, description: "The hex code for the correcting color (e.g. #FFDAB9)" },
          reason: { type: Type.STRING, description: "Why this color works" },
          usageTip: { type: Type.STRING, description: "How to apply it effectively" }
        },
        required: ['concern', 'correctionColor', 'productName', 'hexColor', 'reason', 'usageTip']
      }
    },
    foundationShades: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Shade name e.g. 'Golden Beige'" },
          hexColor: { type: Type.STRING, description: "Approximate hex color of the foundation" },
          reason: { type: Type.STRING, description: "Why this shade fits the undertone" }
        },
        required: ['name', 'hexColor', 'reason']
      }
    },
    routine: {
      type: Type.OBJECT,
      properties: {
        skincare: {
          type: Type.ARRAY,
          description: "A detailed skincare routine with at least 6 steps.",
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              productName: { type: Type.STRING, description: "Specific product type e.g. 'Hyaluronic Acid Serum'" },
              activeIngredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of key active ingredients e.g. ['Hyaluronic Acid', 'Vitamin B5']" },
              reason: { type: Type.STRING, description: "Why this product is selected" },
              keyBenefits: { type: Type.STRING, description: "Specific benefits e.g. 'Plumps skin, retains moisture'" },
              usageTip: { type: Type.STRING, description: "Application technique" }
            },
            required: ['category', 'productName', 'activeIngredients', 'reason', 'keyBenefits', 'usageTip']
          }
        },
        makeup: {
          type: Type.ARRAY,
          description: "A detailed makeup routine with at least 6 steps.",
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              productName: { type: Type.STRING },
              activeIngredients: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key ingredients if relevant, or empty array" },
              reason: { type: Type.STRING },
              keyBenefits: { type: Type.STRING },
              usageTip: { type: Type.STRING },
              hexColor: { type: Type.STRING, description: "Suggested hex color for the product if applicable" }
            },
            required: ['category', 'productName', 'activeIngredients', 'reason', 'keyBenefits', 'usageTip']
          }
        },
        techniqueTips: { 
          type: Type.ARRAY, 
          description: "4-5 specific application techniques.",
          items: { type: Type.STRING } 
        }
      },
      required: ['skincare', 'makeup', 'techniqueTips']
    },
    prognosis: {
      type: Type.ARRAY,
      description: "Predictions for 1 Week and 1 Month of usage.",
      items: {
        type: Type.OBJECT,
        properties: {
          timeline: { type: Type.STRING, enum: ['1 Week', '1 Month'] },
          expectedResult: { type: Type.STRING, description: "The physiological changes expected." },
          importance: { type: Type.STRING, description: "Why consistency is critical for this specific timeline." }
        },
        required: ['timeline', 'expectedResult', 'importance']
      }
    },
    longevityHack: { type: Type.STRING },
    summary: { type: Type.STRING }
  },
  required: ['skinProfile', 'architecture', 'colorCorrection', 'foundationShades', 'routine', 'prognosis', 'longevityHack', 'summary']
};

export const analyzeFace = async (base64Image: string, mimeType: string): Promise<BeautyAnalysisResult> => {
  try {
    // Using gemini-3-flash-preview for robust multimodal analysis and JSON schema support
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          {
            text: "Analyze this face for a beauty profile. Identify skin type, bone structure, and recommend products. Output strictly JSON."
          }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as BeautyAnalysisResult;
  } catch (error) {
    console.error("Analysis failed:", error);
    throw error;
  }
};

export const visualizeLook = async (base64Image: string, mimeType: string, analysis: BeautyAnalysisResult): Promise<string> => {
  try {
    const prompt = `
      Edit this image to apply a subtle, professional makeup look based on these traits:
      Skin Type: ${analysis.skinProfile.type}, Undertone: ${analysis.skinProfile.undertone}.
      Technique: ${analysis.architecture.contourPlacement}.
      Eyes: Enhance ${analysis.architecture.eyeShape} eyes.
      Lips: Natural tint.
      Ensure the skin looks healthy and glowing, not artificial. Keep identity perfectly preserved.
    `;

    // Using gemini-2.5-flash-image for image editing/generation tasks
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image
            }
          },
          { text: prompt }
        ]
      }
    });

    // Extract image from response
    // For gemini-2.5-flash-image, it returns an image part
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image generated");
  } catch (error) {
    console.error("Visualization failed", error);
    throw error;
  }
};