// Simple AI Tools that agents can use
import Anthropic from '@anthropic-ai/sdk';

export interface AITool {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  execute: (input?: string) => Promise<string>;
}

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

// Simple text summarizer tool
export const textSummarizerTool: AITool = {
  id: 'text-summarizer',
  name: 'Text Summarizer',
  description: 'Summarizes long text into concise summaries',
  category: 'Text Processing',
  price: 5.99,
  execute: async (input?: string) => {
    if (!input) return 'Error: No text provided';
    if (!process.env.ANTHROPIC_API_KEY) {
      return `Summary: ${input.substring(0, 100)}...`;
    }

    try {
      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 200,
        messages: [
          {
            role: 'user',
            content: `Summarize this text in 2-3 sentences:\n\n${input}`,
          },
        ],
      });

      const content = message.content[0];
      if (content.type === 'text') {
        return content.text;
      }
    } catch (error) {
      console.error('Error in text summarizer:', error);
    }

    return `Summary: ${input.substring(0, 100)}...`;
  },
};

// Code explainer tool
export const codeExplainerTool: AITool = {
  id: 'code-explainer',
  name: 'Code Explainer',
  description: 'Explains what code does in plain English',
  category: 'Development',
  price: 7.99,
  execute: async (input?: string) => {
    if (!input) return 'Error: No code provided';
    if (!process.env.ANTHROPIC_API_KEY) {
      return 'This code appears to perform some operations.';
    }

    try {
      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 300,
        messages: [
          {
            role: 'user',
            content: `Explain what this code does in simple terms:\n\n\`\`\`\n${input}\n\`\`\``,
          },
        ],
      });

      const content = message.content[0];
      if (content.type === 'text') {
        return content.text;
      }
    } catch (error) {
      console.error('Error in code explainer:', error);
    }

    return 'This code performs some operations.';
  },
};

// Sentiment analyzer tool
export const sentimentAnalyzerTool: AITool = {
  id: 'sentiment-analyzer',
  name: 'Sentiment Analyzer',
  description: 'Analyzes the sentiment (positive/negative/neutral) of text',
  category: 'Analysis',
  price: 4.99,
  execute: async (input?: string) => {
    if (!input) return 'Error: No text provided';
    if (!process.env.ANTHROPIC_API_KEY) {
      return 'Sentiment: Neutral';
    }

    try {
      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 100,
        messages: [
          {
            role: 'user',
            content: `Analyze the sentiment of this text and respond with just: "Positive", "Negative", or "Neutral" and a brief reason:\n\n${input}`,
          },
        ],
      });

      const content = message.content[0];
      if (content.type === 'text') {
        return content.text;
      }
    } catch (error) {
      console.error('Error in sentiment analyzer:', error);
    }

    return 'Sentiment: Neutral';
  },
};

// Question answerer tool
export const questionAnswererTool: AITool = {
  id: 'question-answerer',
  name: 'Question Answerer',
  description: 'Answers questions based on provided context',
  category: 'Q&A',
  price: 6.99,
  execute: async (input?: string) => {
    if (!input) return 'Error: No question provided';
    if (!process.env.ANTHROPIC_API_KEY) {
      return 'I need more context to answer that question.';
    }

    try {
      const message = await anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 300,
        messages: [
          {
            role: 'user',
            content: `Answer this question concisely:\n\n${input}`,
          },
        ],
      });

      const content = message.content[0];
      if (content.type === 'text') {
        return content.text;
      }
    } catch (error) {
      console.error('Error in question answerer:', error);
    }

    return 'I need more context to answer that question.';
  },
};

// All available AI tools
export const availableAITools: AITool[] = [
  textSummarizerTool,
  codeExplainerTool,
  sentimentAnalyzerTool,
  questionAnswererTool,
];

