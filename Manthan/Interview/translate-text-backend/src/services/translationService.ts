import { TranslateClient, TranslateTextCommand } from "@aws-sdk/client-translate";
import dotenv from "dotenv";

dotenv.config();

const client = new TranslateClient({
    region: process.env.AWS_REGION || "us-east-1",
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || "",
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "",
        ...(process.env.AWS_SESSION_TOKEN ? { sessionToken: process.env.AWS_SESSION_TOKEN } : {})
    }
});

export const translateText = async (text: string, sourceLang: string, targetLang: string) => {
    const command = new TranslateTextCommand({
        Text: text,
        SourceLanguageCode: sourceLang,
        TargetLanguageCode: targetLang,
        Settings: {
            Formality: "FORMAL"
        }
    });

    try {
        const response = await client.send(command);
        return response.TranslatedText;
    } catch (error) {
        console.error("Error translating text:", error);
        throw error;
    }
};
