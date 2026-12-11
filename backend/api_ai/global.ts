import { GoogleGenAI } from "@google/genai";


export const ai = new GoogleGenAI({
    apiKey: Bun.env.API_KEYS_IA
});

export const rules = await Bun.file(
    `${import.meta.dir}/rules.txt`
).text();
