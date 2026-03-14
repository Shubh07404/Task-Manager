import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET() {
  try {
    const [rows] = await pool.query('SELECT * FROM tasks ORDER BY created_at DESC');
    return NextResponse.json(rows);
  } catch (error) {
    console.error("DATABASE GET ERROR:", error.message);
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const [result] = await pool.query(
      `INSERT INTO tasks (
        task_subject, team, team_lead, team_member, project, insurer, 
        plan, product, platform, environment, stage, phase, priority, 
        time_spent, total_time, status, remarks
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.task_subject || null, data.team || null, data.team_lead || null, 
        data.team_member || null, data.project || null, data.insurer || null, 
        data.plan || null, data.product || null, data.platform || null, 
        data.environment || null, data.stage || null, data.phase || null, 
        data.priority || null, data.time_spent || 0, data.total_time || 0, 
        data.status || 'New', data.remarks || null
      ] 
    );
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DATABASE POST ERROR:", error.message);
    return NextResponse.json({ error: 'Failed to save task' }, { status: 500 });
  }
}

// NEW: This allows the Kanban board to update the task status when dropped
export async function PATCH(request) {
  try {
    const { task_id, status } = await request.json();
    if (!task_id || !status) return NextResponse.json({ error: 'Missing data' }, { status: 400 });

    await pool.query('UPDATE tasks SET status = ? WHERE task_id = ?', [status, task_id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DATABASE PATCH ERROR:", error.message);
    return NextResponse.json({ error: 'Failed to update task status' }, { status: 500 });
  }
}