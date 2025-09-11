import OpenAI from "openai";
import { config } from "dotenv"; 
config()

console.log("API Key loaded:", process.env.API_KEY ? "Yes" : "No");
console.log("API Key length:", process.env.API_KEY?.length || 0);

const client = new OpenAI({
    baseURL: "https://api.chatanywhere.tech/v1",
    apiKey: process.env.API_KEY  
});

export default client