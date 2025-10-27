import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ category: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '1';
    const pageSize = searchParams.get('pageSize') || '25';

    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
    }

    const resolvedParams = await params;
    
    console.log('Запрос категории:', {
      category: resolvedParams.category,
      page,
      pageSize
    });
    
    const response = await fetch(
      `${BACKEND_URL}/docker-hub/category/${resolvedParams.category}?page=${page}&pageSize=${pageSize}`,
      {
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error категории:', {
        status: response.status,
        body: errorText
      });
      throw new Error(`Backend error: ${response.status}`);
    }

    const data = await response.json();
    console.log('Категория успешно получена:', {
      category: resolvedParams.category,
      count: data.count,
      resultsCount: data.results?.length
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('Ошибка получения образов по категории:', error);
    return NextResponse.json(
      { error: 'Не удалось получить образы по категории' },
      { status: 500 }
    );
  }
}
