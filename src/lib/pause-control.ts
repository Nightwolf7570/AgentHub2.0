// Pause control for transactions - useful for demos
import { readFileSync, writeFileSync, existsSync, unlinkSync } from 'fs';
import { join } from 'path';

const PAUSE_FILE = join(process.cwd(), '.pause-transactions');

export function isPaused(): boolean {
  // Check environment variable first
  if (process.env.PAUSE_TRANSACTIONS === 'true') {
    return true;
  }
  
  // Check pause file
  if (existsSync(PAUSE_FILE)) {
    try {
      const content = readFileSync(PAUSE_FILE, 'utf-8').trim();
      return content === 'true' || content === '1';
    } catch {
      return false;
    }
  }
  
  return false;
}

export function pauseTransactions(): void {
  try {
    writeFileSync(PAUSE_FILE, 'true', 'utf-8');
    console.log('⏸️  Transactions PAUSED');
  } catch (error) {
    console.error('Error pausing transactions:', error);
  }
}

export function resumeTransactions(): void {
  try {
    if (existsSync(PAUSE_FILE)) {
      unlinkSync(PAUSE_FILE);
    }
    console.log('▶️  Transactions RESUMED');
  } catch (error) {
    console.error('Error resuming transactions:', error);
  }
}

export function getPauseStatus(): { paused: boolean; reason: string } {
  if (process.env.PAUSE_TRANSACTIONS === 'true') {
    return { paused: true, reason: 'Environment variable PAUSE_TRANSACTIONS=true' };
  }
  
  if (existsSync(PAUSE_FILE)) {
    try {
      const content = readFileSync(PAUSE_FILE, 'utf-8').trim();
      if (content === 'true' || content === '1') {
        return { paused: true, reason: 'Pause file (.pause-transactions) exists' };
      }
    } catch {
      // File exists but can't read it
    }
  }
  
  return { paused: false, reason: 'Not paused' };
}

