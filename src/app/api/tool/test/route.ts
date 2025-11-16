import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { endpoint, exampleRequest, timeout = 10000 } = await request.json();

    if (!endpoint || typeof endpoint !== 'string') {
      return NextResponse.json(
        { error: 'Endpoint URL is required' },
        { status: 400 }
      );
    }

    // Validate URL
    try {
      new URL(endpoint);
    } catch {
      return NextResponse.json(
        { error: 'Invalid endpoint URL' },
        { status: 400 }
      );
    }

    // Parse example request if it's a string
    let requestBody;
    try {
      requestBody = typeof exampleRequest === 'string' 
        ? JSON.parse(exampleRequest) 
        : exampleRequest;
    } catch {
      return NextResponse.json(
        { error: 'Invalid JSON in example request' },
        { status: 400 }
      );
    }

    // Make request with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    const startTime = Date.now();
    
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;

      const responseText = await response.text();
      
      // Try to parse as JSON
      let parsedResponse;
      try {
        parsedResponse = JSON.parse(responseText);
      } catch {
        parsedResponse = responseText;
      }

      return NextResponse.json({
        success: response.ok,
        responseTime,
        response: parsedResponse,
        statusCode: response.status,
        statusText: response.statusText,
      });
    } catch (error: any) {
      clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        return NextResponse.json({
          success: false,
          error: `Request timed out after ${timeout}ms`,
          responseTime: timeout,
        });
      }

      return NextResponse.json({
        success: false,
        error: error.message || 'Network error',
        responseTime: Date.now() - startTime,
      });
    }
  } catch (error) {
    console.error('Error testing tool endpoint:', error);
    return NextResponse.json(
      { error: 'Failed to test endpoint' },
      { status: 500 }
    );
  }
}

