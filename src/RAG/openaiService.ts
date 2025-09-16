import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

export const openai = new OpenAI({
  apiKey: process.env.API_KEY as string,
  baseURL: process.env.API_BASE,
});
