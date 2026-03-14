import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';

export async function GET() {
  try {
    // Only fetch options where is_active is 1 (true)
    const [rows] = await pool.query(
      'SELECT category, option_value AS item_value FROM dropdown_options WHERE is_active = 1 ORDER BY option_value ASC'
    );
    
    const options = rows.reduce((acc, row) => {
      if (!acc[row.category]) {
        acc[row.category] = [];
      }
      acc[row.category].push(row.item_value);
      return acc;
    }, {});

    return NextResponse.json(options);
  } catch (error) {
    console.error("OPTIONS GET ERROR:", error);
    return NextResponse.json({ error: 'Failed to fetch options' }, { status: 500 });
  }
}