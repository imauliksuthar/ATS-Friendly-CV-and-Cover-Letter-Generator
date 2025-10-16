import { GoogleGenAI, Type } from "@google/genai";
import type { GeneratedContent } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        atsFriendlyCv: {
            type: Type.OBJECT,
            properties: {
                fullName: { type: Type.STRING },
                contact: {
                    type: Type.OBJECT,
                    properties: {
                        phone: { type: Type.STRING },
                        email: { type: Type.STRING },
                        linkedin: { type: Type.STRING },
                    },
                    required: ["phone", "email", "linkedin"]
                },
                summary: { type: Type.STRING },
                experience: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            role: { type: Type.STRING },
                            company: { type: Type.STRING },
                            dates: { type: Type.STRING },
                            achievements: { type: Type.ARRAY, items: { type: Type.STRING } }
                        },
                        required: ["role", "company", "dates", "achievements"]
                    }
                },
                skills: {
                    type: Type.OBJECT,
                    properties: {
                        technical: { type: Type.ARRAY, items: { type: Type.STRING } },
                        soft: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                     required: ["technical", "soft"]
                },
                education: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            degree: { type: Type.STRING },
                            university: { type: Type.STRING },
                            dates: { type: Type.STRING }
                        },
                        required: ["degree", "university", "dates"]
                    }
                }
            },
             required: ["fullName", "contact", "summary", "experience", "skills", "education"]
        },
        coverLetter: { type: Type.STRING },
        feedback: { type: Type.STRING }
    },
    required: ["atsFriendlyCv", "coverLetter", "feedback"]
};


export const generateCvAndCoverLetter = async (companyName: string, jobRole: string, userCV: string, jobDescription: string): Promise<GeneratedContent> => {
    const prompt = `
    Act as an expert recruiter and CV writer for the UK Fintech/technical job market. I will provide you with a user's current CV(s) and a target job description. Your task is to generate a new, ATS-friendly CV, a compelling cover letter, and provide hiring manager feedback. You must extract the user's full name from the provided CV content.

    **User's Current CV(s):**
    ---
    ${userCV}
    ---

    **Target Job Description:**
    ---
    ${jobDescription}
    ---

    **Target Job Role:** ${jobRole}
    **Target Company:** ${companyName}

    Follow these rules strictly:
    1.  **Extract Name:** Identify and extract the user's full name from the CV content to use in the generated documents.
    2.  **Review and Feedback:** Analyze the provided CV. Identify weak areas, overused buzzwords, and missing metrics.
    3.  **Results-Driven CV:** Rewrite the CV to be results-driven, quantifiable, and compelling. Focus on achievements, not just duties. Use action verbs.
    4.  **Professional Summary:** Write a powerful, 3-line professional summary that hooks a recruiter in under 10 seconds.
    5.  **ATS-Friendly Format:** The final CV must be in a clean, modern, single-column format suitable for Applicant Tracking Systems. No graphics, tables, or multi-column layouts. Use standard headings like 'Professional Summary', 'Work Experience', 'Skills', 'Education'.
    6.  **Tailoring:** Tailor the entire CV to the specific job description and job role provided. Highlight matching experience and reword sections to align with the language used in the job description.
    7.  **Cover Letter:** Write a personal, enthusiastic cover letter under 200 words, based on the new CV and the job description. The cover letter should be formatted professionally with paragraphs and line breaks (\\n). It should include a salutation, body, and closing.
    8.  **Hiring Manager Perspective:** Provide feedback as a hiring manager. First, briefly describe what a top 1% candidate's resume would look like for this role. Then, compare it to the user's original CV and list the key changes you made as a bulleted list (using '*' for bullets), explaining the rationale behind each change. Format this feedback using markdown.
    9.  **Conciseness for File Size:** All generated text must be concise. The goal is to ensure the final output documents (PDF and Word) are lightweight and well under 2MB. Avoid unnecessary verbosity.

    Return your response as a JSON object. Do not include any introductory text, markdown formatting like \`\`\`json, or any other text outside of the JSON object. The JSON object must strictly adhere to the provided schema.
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        const jsonText = response.text.trim();
        const parsedData = JSON.parse(jsonText);
        
        return parsedData as GeneratedContent;

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate content from Gemini API.");
    }
};