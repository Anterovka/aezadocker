import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const page = searchParams.get('page') || '1';
    const pageSize = searchParams.get('pageSize') || '25';

    console.log('API поиск образов:', { query, page, pageSize });

    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
    }

    const response = await fetch(
      `${BACKEND_URL}/docker-hub/search?q=${encodeURIComponent(query)}&page=${page}&pageSize=${pageSize}`,
      {
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error поиска:', {
        status: response.status,
        body: errorText
      });
      throw new Error(`Backend error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Поиск успешен. Результатов:', data.count);
    return NextResponse.json(data);
  } catch (error) {
    console.error('Ошибка поиска образов:', error);
    return NextResponse.json(
      { error: 'Не удалось выполнить поиск образов' },
      { status: 500 }
    );
  }
}
