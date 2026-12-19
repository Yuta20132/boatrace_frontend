export class ApiError extends Error {
  readonly status: number;
  readonly code: string | null;

  constructor(status: number, message: string, code: string | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function shouldRetry(error: unknown): boolean {
  if (error instanceof ApiError) {
    return error.status === 503;
  }
  return true;
}

export function describeApiError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 400) {
      return '入力内容を確認してください。';
    }
    if (error.status === 401) {
      return '再認証が必要です。';
    }
    if (error.status === 403) {
      return 'この情報を表示する権限がありません。';
    }
    if (error.status === 404) {
      return '対象が見つかりません。';
    }
    if (error.status === 503) {
      return '一時的に取得できません。再試行してください。';
    }
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return '通信に失敗しました。';
}
