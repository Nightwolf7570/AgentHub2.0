// Simple AI Agent that can evaluate and purchase tools
import Anthropic from '@anthropic-ai/sdk';

export interface AgentDecision {
  shouldBuy: boolean;
  reason: string;
  confidence?: number;
}

export class SimpleAIAgent {
  private anthropic: Anthropic;
  private name: string;
  private budget: number;
  private preferences: string[];

  constructor(name: string, budget: number, preferences: string[] = []) {
    this.name = name;
    this.budget = budget;
    this.preferences = preferences;
    this.anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY || '',
    });
  }

  // Evaluate a tool and decide if the agent should buy it
  async evaluateTool(tool: {
    name: string;
    description: string;
    price: number;
    category: string;
  }): Promise<AgentDecision> {
    if (!process.env.ANTHROPIC_API_KEY) {
      // Fallback to simple rule-based decision
      return this.simpleDecision(tool);
    }

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 200,
        messages: [
          {
            role: 'user',
            content: `You are ${this.name}, an AI agent with a budget of $${this.budget.toFixed(2)}.

Your role and needs:
${this.getRoleDescription()}

Tool available:
- Name: ${tool.name}
- Description: ${tool.description}
- Category: ${tool.category}
- Price: $${tool.price.toFixed(2)}

Should you buy this tool? Consider:
1. Is it within your budget?
2. Does it help you perform your role better?
3. Is the price reasonable for what it offers?
4. How does it align with your specific needs?

Respond in JSON format:
{
  "shouldBuy": true/false,
  "reason": "brief explanation of why this tool helps your role",
  "confidence": 0.0-1.0
}`,
          },
        ],
      });

      const content = message.content[0];
      if (content.type === 'text') {
        // Try to parse JSON from response
        const text = content.text;
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const decision = JSON.parse(jsonMatch[0]);
          return {
            shouldBuy: decision.shouldBuy === true,
            reason: decision.reason || 'No reason provided',
            confidence: decision.confidence || 0.5,
          };
        }
      }
    } catch (error) {
      console.error(`Error evaluating tool for ${this.name}:`, error);
    }

    // Fallback to simple decision
    return this.simpleDecision(tool);
  }

  private getRoleDescription(): string {
    // Map agent names to their roles and why they need tools
    const roleMap: Record<string, string> = {
      'ContentModerator': 'You moderate user-generated content for a platform. You need tools to analyze sentiment (to detect toxic content), summarize text (to quickly review long posts), and understand content quickly. This helps you flag inappropriate content efficiently.',
      'CodeReviewer': 'You review code submissions in a development team. You need tools to explain code (to understand what complex code does), understand functionality (to verify correctness), and help developers improve their code. This makes your reviews faster and more thorough.',
      'CustomerSupport': 'You handle customer inquiries and support tickets. You need tools to quickly answer questions (to respond faster), provide helpful responses (to solve customer problems), and understand customer needs. This improves response time and customer satisfaction.',
      'SocialMediaAnalyst': 'You analyze social media posts and trends for a brand. You need tools to understand sentiment (to gauge public opinion), summarize content (to track trends), and analyze text (to identify key topics). This helps you provide insights to marketing teams.',
      'ResearchAssistant': 'You help researchers by processing and analyzing information. You need tools to summarize documents, extract key points, and analyze content. This helps researchers save time and focus on insights.',
      'DocumentProcessor': 'You process and organize documents. You need tools to extract information, summarize content, and categorize documents. This helps you organize large document collections efficiently.',
      'QualityAssurance': 'You ensure quality of content and products. You need tools to analyze content, check for issues, and summarize findings. This helps you maintain high standards.',
      'DataProcessor': 'You process and analyze data. You need tools to summarize information, extract insights, and analyze patterns. This helps you turn raw data into actionable insights.',
      'TechnicalWriter': 'You create technical documentation. You need tools to explain complex concepts, summarize technical information, and answer questions. This helps you create clear, helpful documentation.',
    };
    return roleMap[this.name] || `You are ${this.name}, an AI agent that needs tools to perform your tasks effectively.`;
  }

  private simpleDecision(tool: {
    name: string;
    description: string;
    price: number;
    category: string;
  }): AgentDecision {
    // Simple rule-based decision
    if (tool.price > this.budget) {
      return {
        shouldBuy: false,
        reason: `Too expensive ($${tool.price.toFixed(2)} > $${this.budget.toFixed(2)})`,
        confidence: 1.0,
      };
    }

    // Check if tool matches preferences
    const matchesPreference = this.preferences.some(pref =>
      tool.name.toLowerCase().includes(pref.toLowerCase()) ||
      tool.description.toLowerCase().includes(pref.toLowerCase()) ||
      tool.category.toLowerCase().includes(pref.toLowerCase())
    );

    if (matchesPreference) {
      return {
        shouldBuy: true,
        reason: `Matches my preferences: ${this.preferences.join(', ')}`,
        confidence: 0.8,
      };
    }

    // Random decision with budget consideration
    const priceRatio = tool.price / this.budget;
    const shouldBuy = Math.random() > priceRatio * 0.5; // Less likely to buy expensive tools

    return {
      shouldBuy,
      reason: shouldBuy
        ? `Good value for $${tool.price.toFixed(2)}`
        : `Not interested right now`,
      confidence: 0.6,
    };
  }

  // Use a tool (simple execution)
  async useTool(tool: { name: string; description: string; input?: string }): Promise<string> {
    if (!process.env.ANTHROPIC_API_KEY) {
      return `[${this.name}] Used ${tool.name}: Simulated result`;
    }

    try {
      const message = await this.anthropic.messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 300,
        messages: [
          {
            role: 'user',
            content: `You are ${this.name}, an AI agent using the tool "${tool.name}".

Tool description: ${tool.description}
${tool.input ? `Input: ${tool.input}` : ''}

Execute the tool and return the result. Be concise.`,
          },
        ],
      });

      const content = message.content[0];
      if (content.type === 'text') {
        return `[${this.name}] ${tool.name} result: ${content.text}`;
      }
    } catch (error) {
      console.error(`Error using tool for ${this.name}:`, error);
    }

    return `[${this.name}] Used ${tool.name}: Simulated result`;
  }
}

