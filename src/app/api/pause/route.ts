import { NextResponse } from 'next/server';
import { getPauseStatus } from '@/lib/pause-control';
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'fs';
import { join } from 'path';

const PAUSE_FILE = join(process.cwd(), '.pause-transactions');

// Server-side pause control functions
function pauseTransactions(): void {
  try {
    writeFileSync(PAUSE_FILE, 'true', 'utf-8');
  } catch (error) {
    console.error('Error pausing transactions:', error);
    throw error;
  }
}

function resumeTransactions(): void {
  try {
    if (existsSync(PAUSE_FILE)) {
      unlinkSync(PAUSE_FILE);
    }
  } catch (error) {
    console.error('Error resuming transactions:', error);
    throw error;
  }
}

export async function GET() {
  try {
    const status = getPauseStatus();
    return NextResponse.json(status);
  } catch (error) {
    console.error('Error getting pause status:', error);
    return NextResponse.json(
      { paused: false, reason: 'Error checking status' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === 'pause' || action === 'on') {
      pauseTransactions();
      const status = getPauseStatus();
      return NextResponse.json({ 
        paused: true,
        ...status,
        message: 'Transactions paused' 
      });
    } else if (action === 'resume' || action === 'off') {
      resumeTransactions();
      const status = getPauseStatus();
      return NextResponse.json({ 
        paused: false,
        ...status,
        message: 'Transactions resumed' 
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Use "pause" or "resume"' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error controlling pause:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Internal server error' },
      { status: 500 }
    );
  }
}

