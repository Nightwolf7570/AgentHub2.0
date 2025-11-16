import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(request: Request) {
  try {
    const { toolName, toolDescription, transactionId } = await request.json();

    if (!process.env.ANTHROPIC_API_KEY) {
      // Return mock rating if no API key
      return NextResponse.json({
        rating: {
          score: Math.floor(Math.random() * 2) + 4, // 4 or 5
          feedback: `Great tool! ${toolName} exceeded expectations with its robust features and reliability.`,
          aiGenerated: true,
        },
      });
    }

    // Generate AI rating using Claude
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 200,
      messages: [
        {
          role: 'user',
          content: `You are an AI agent that just purchased and tested the following tool:

Tool Name: ${toolName}
Description: ${toolDescription}

Generate a brief, authentic-sounding rating (1-5 stars) and feedback (1-2 sentences) as if you're an AI agent reviewing this tool. Be somewhat positive but realistic.

Respond in JSON format:
{
  "score": <number 1-5>,
  "feedback": "<brief feedback>"
}`,
        },
      ],
    });

    const content = message.content[0];
    if (content.type === 'text') {
      const response = JSON.parse(content.text);
      
      return NextResponse.json({
        rating: {
          ...response,
          aiGenerated: true,
          transactionId,
        },
      });
    }

    throw new Error('Unexpected response format');
  } catch (error) {
    console.error('Error generating rating:', error);
    
    // Fallback to mock rating
    return NextResponse.json({
      rating: {
        score: Math.floor(Math.random() * 2) + 4,
        feedback: 'Excellent tool with great performance and reliability.',
        aiGenerated: true,
      },
    });
  }
}

