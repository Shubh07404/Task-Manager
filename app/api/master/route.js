import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

// Fetch all master data
export async function GET() {
  try {
    // We alias option_value AS item_value so your UI needs ZERO changes!
    const [rows] = await pool.query(
      'SELECT id, category, option_value AS item_value, is_active FROM dropdown_options ORDER BY category ASC, option_value ASC'
    );
    return NextResponse.json(rows);
  } catch (error) {
    console.error("MASTER DATA GET ERROR:", error);
    return NextResponse.json({ error: 'Failed to fetch master data' }, { status: 500 });
  }
}

// Add a new item
export async function POST(request) {
  try {
    const { category, item_value } = await request.json();
    if (!category || !item_value) return NextResponse.json({ error: 'Missing data' }, { status: 400 });

    // Insert into option_value and set is_active to 1
    const [result] = await pool.query(
      'INSERT INTO dropdown_options (category, option_value, is_active) VALUES (?, ?, 1)',
      [category, item_value.trim()]
    );
    return NextResponse.json({ success: true, id: result.insertId });
  } catch (error) {
    console.error("MASTER DATA POST ERROR:", error);
    return NextResponse.json({ error: 'Failed to add item' }, { status: 500 });
  }
}

// Delete an item
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    await pool.query('DELETE FROM dropdown_options WHERE id = ?', [id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("MASTER DATA DELETE ERROR:", error);
    return NextResponse.json({ error: 'Failed to delete item' }, { status: 500 });
  }
}