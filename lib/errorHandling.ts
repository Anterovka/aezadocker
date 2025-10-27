

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
  details?: any;
}

export class ApiException extends Error {
  public status?: number;
  public code?: string;
  public details?: any;

  constructor(message: string, status?: number, code?: string, details?: any) {
    super(message);
    this.name = 'ApiException';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const safeFetch = async (
  url: string,
  options: RequestInit = {}
): Promise<{ data?: any; error?: ApiError }> => {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new ApiException(
        errorData.message || `HTTP ${response.status}: ${response.statusText}`,
        response.status,
        errorData.code,
        errorData
      );
    }

    const data = await response.json();
    return { data };
  } catch (error) {
    if (error instanceof ApiException) {
      return { error: error };
    }

return {
      error: {
        message: error instanceof Error ? error.message : 'Неизвестная ошибка',
        status: 0,
        code: 'NETWORK_ERROR',
      },
    };
  }
};

export const handleApiError = (error: any): string => {
  if (error instanceof ApiException) {
    return error.message;
  }

  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.message) {
    return error.message;
  }

  return 'Произошла неожиданная ошибка';
};

export const validateApiResponse = (response: any): boolean => {
  if (!response) {
    throw new ApiException('Пустой ответ от сервера', 500, 'EMPTY_RESPONSE');
  }

  if (response.error) {
    throw new ApiException(response.error.message, response.error.status, response.error.code);
  }

  return true;
};

export const fetchWithRetry = async (
  url: string,
  options: RequestInit = {},
  maxRetries: number = 3,
  delay: number = 1000
): Promise<any> => {
  let lastError: Error;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const result = await safeFetch(url, options);

      if (result.error) {
        throw new ApiException(result.error.message, result.error.status, result.error.code);
      }

      return result.data;
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));

if (error instanceof ApiException && error.status && error.status >= 400 && error.status < 500) {
        throw error;
      }

if (attempt === maxRetries) {
        throw lastError;
      }

await new Promise(resolve => setTimeout(resolve, delay * Math.pow(2, attempt)));
    }
  }

  throw lastError!;
};

export const withErrorHandling = <T extends any[], R>(
  fn: (...args: T) => Promise<R>,
  context?: string
) => {
  return async (...args: T): Promise<R> => {
    try {
      return await fn(...args);
    } catch (error) {
      console.error(`Error in ${context || 'API method'}:`, error);

      if (error instanceof ApiException) {
        throw error;
      }

      throw new ApiException(
        error instanceof Error ? error.message : 'Неизвестная ошибка',
        500,
        'INTERNAL_ERROR'
      );
    }
  };
};
