import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ namespace: string; name: string }> }
) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
    }

    const resolvedParams = await params;
    
    // Логируем запрос для диагностики
    console.log('Запрос к backend:', {
      url: `${BACKEND_URL}/docker-hub/image/${resolvedParams.namespace}/${resolvedParams.name}`,
      hasAuth: !!authHeader,
      authType: authHeader.split(' ')[0]
    });
    
    const response = await fetch(
      `${BACKEND_URL}/docker-hub/image/${resolvedParams.namespace}/${resolvedParams.name}`,
      {
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Backend error:', {
        status: response.status,
        statusText: response.statusText,
        body: errorText
      });
      throw new Error(`Backend error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Ошибка получения информации об образе:', error);
    return NextResponse.json(
      { error: 'Не удалось получить информацию об образе' },
      { status: 500 }
    );
  }
}
