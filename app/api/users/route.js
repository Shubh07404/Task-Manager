import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET() {
  try {
    const [rows] = await pool.query('SELECT id, name, email, role FROM users ORDER BY name ASC');
    return NextResponse.json(rows);
  } catch (error) { return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 }); }
}

export async function POST(request) {
  try {
    const { name, email, password, role } = await request.json();
    await pool.query('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)', [name, email, password, role]);
    return NextResponse.json({ success: true });
  } catch (error) { return NextResponse.json({ error: 'Email already exists' }, { status: 500 }); }
}

export async function DELETE(request) {
  try {
    const id = new URL(request.url).searchParams.get('id');
    await pool.query('DELETE FROM users WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) { return NextResponse.json({ error: 'Failed to delete' }, { status: 500 }); }
}