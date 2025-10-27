import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ namespace: string; name: string }> }
) {
  try {
    const { searchParams } = new URL(request.url);
    const tag = searchParams.get('tag') || 'latest';

    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Требуется авторизация' }, { status: 401 });
    }

    const resolvedParams = await params;
    const response = await fetch(
      `${BACKEND_URL}/docker-hub/image/${resolvedParams.namespace}/${resolvedParams.name}/size?tag=${tag}`,
      {
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Backend error: ${response.status}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Ошибка получения размера образа:', error);
    return NextResponse.json(
      { error: 'Не удалось получить размер образа' },
      { status: 500 }
    );
  }
}
