export interface ValidationError {
  type: 'error' | 'warning';
  message: string;
  blockId?: string;
  connectionId?: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationError[];
}

export function validateSchema(blocks: any[], connections: any[]): ValidationResult {
  const errors: ValidationError[] = [];
  const warnings: ValidationError[] = [];

blocks.forEach((block, index) => {

    if (!block.id) {
      errors.push({
        type: 'error',
        message: `Блок ${index + 1}: отсутствует ID`,
        blockId: block.id
      });
    }

    if (!block.type) {
      errors.push({
        type: 'error',
        message: `Блок ${index + 1}: отсутствует тип`,
        blockId: block.id
      });
    }

    if (!block.text || block.text.trim() === '') {
      errors.push({
        type: 'error',
        message: `Блок ${index + 1}: отсутствует название`,
        blockId: block.id
      });
    }

if (typeof block.x !== 'number' || typeof block.y !== 'number') {
      errors.push({
        type: 'error',
        message: `Блок ${index + 1}: некорректные координаты`,
        blockId: block.id
      });
    }

if (typeof block.width !== 'number' || typeof block.height !== 'number') {
      errors.push({
        type: 'error',
        message: `Блок ${index + 1}: некорректные размеры`,
        blockId: block.id
      });
    }

const duplicateBlocks = blocks.filter(b => b.id === block.id);
    if (duplicateBlocks.length > 1) {
      errors.push({
        type: 'error',
        message: `Блок ${index + 1}: дублирующийся ID "${block.id}"`,
        blockId: block.id
      });
    }

if (block.type === 'container' || block.type === 'service') {
      if (!block.properties?.image && !block.properties?.build) {
        warnings.push({
          type: 'warning',
          message: `Контейнер "${block.text}" без указанного Docker образа`,
          blockId: block.id
        });
      }

const hasNetworkConnection = connections.some(conn =>
        (conn.sourceId === block.id || conn.targetId === block.id) &&
        blocks.find(b => b.id === (conn.sourceId === block.id ? conn.targetId : conn.sourceId))?.type === 'network'
      );

      if (!hasNetworkConnection && !block.properties?.networks?.length) {
        warnings.push({
          type: 'warning',
          message: `Контейнер "${block.text}" не подключен ни к одной сети`,
          blockId: block.id
        });
      }
    }

if (block.type === 'database') {
      if (!block.properties?.volumes?.length && !block.properties?.storage) {
        warnings.push({
          type: 'warning',
          message: `База данных "${block.text}" без указанного хранилища`,
          blockId: block.id
        });
      }

      if (!block.properties?.image && !block.properties?.engine) {
        warnings.push({
          type: 'warning',
          message: `База данных "${block.text}" без указанного образа`,
          blockId: block.id
        });
      }
    }

if (block.type === 'cache') {
      if (!block.properties?.volumes?.length) {
        warnings.push({
          type: 'warning',
          message: `Кэш "${block.text}" без указанного хранилища`,
          blockId: block.id
        });
      }
    }

if (block.type === 'message-queue') {
      if (!block.properties?.volumes?.length) {
        warnings.push({
          type: 'warning',
          message: `Очередь сообщений "${block.text}" без указанного хранилища`,
          blockId: block.id
        });
      }
    }

if (block.type === 'monitoring') {
      if (!block.properties?.volumes?.length) {
        warnings.push({
          type: 'warning',
          message: `Система мониторинга "${block.text}" без указанного хранилища`,
          blockId: block.id
        });
      }
    }

if (block.type === 'object-storage') {
      if (!block.properties?.volumes?.length) {
        warnings.push({
          type: 'warning',
          message: `Объектное хранилище "${block.text}" без указанного хранилища`,
          blockId: block.id
        });
      }
    }
  });

connections.forEach((connection, index) => {

    if (!connection.id) {
      errors.push({
        type: 'error',
        message: `Соединение ${index + 1}: отсутствует ID`,
        connectionId: connection.id
      });
    }

    if (!connection.sourceId && !connection.source) {
      errors.push({
        type: 'error',
        message: `Соединение ${index + 1}: отсутствует источник`,
        connectionId: connection.id
      });
    }

    if (!connection.targetId && !connection.target) {
      errors.push({
        type: 'error',
        message: `Соединение ${index + 1}: отсутствует цель`,
        connectionId: connection.id
      });
    }

const sourceId = connection.sourceId || connection.source;
    const targetId = connection.targetId || connection.target;

    if (sourceId && !blocks.find(b => b.id === sourceId)) {
      errors.push({
        type: 'error',
        message: `Соединение ${index + 1}: источник "${sourceId}" не найден`,
        connectionId: connection.id
      });
    }

    if (targetId && !blocks.find(b => b.id === targetId)) {
      errors.push({
        type: 'error',
        message: `Соединение ${index + 1}: цель "${targetId}" не найдена`,
        connectionId: connection.id
      });
    }

if (sourceId === targetId) {
      errors.push({
        type: 'error',
        message: `Соединение ${index + 1}: блок не может быть соединен сам с собой`,
        connectionId: connection.id
      });
    }

const duplicateConnections = connections.filter(c =>
      (c.sourceId === sourceId && c.targetId === targetId) ||
      (c.source === sourceId && c.target === targetId)
    );
    if (duplicateConnections.length > 1) {
      errors.push({
        type: 'error',
        message: `Соединение ${index + 1}: дублирующееся соединение`,
        connectionId: connection.id
      });
    }
  });

if (blocks.length === 0) {
    warnings.push({
      type: 'warning',
      message: 'Схема пуста - нет блоков'
    });
  }

  if (blocks.length > 0 && connections.length === 0) {
    warnings.push({
      type: 'warning',
      message: 'Нет соединений между блоками'
    });
  }

const containerBlocks = blocks.filter(b => b.type === 'container' || b.type === 'service');
  const databaseBlocks = blocks.filter(b => b.type === 'database');
  const networkBlocks = blocks.filter(b => b.type === 'network');

if (containerBlocks.length > 1 && networkBlocks.length === 0) {
    warnings.push({
      type: 'warning',
      message: 'Рекомендуется добавить сеть для связи между контейнерами'
    });
  }

if (containerBlocks.length > 0 && databaseBlocks.length === 0) {
    warnings.push({
      type: 'warning',
      message: 'Рекомендуется добавить базу данных для хранения данных приложения'
    });
  }

const isolatedServices = containerBlocks.filter(block => {
    const hasConnections = connections.some(conn =>
      conn.sourceId === block.id || conn.targetId === block.id
    );
    return !hasConnections;
  });

  if (isolatedServices.length > 0) {
    warnings.push({
      type: 'warning',
      message: `Найдены изолированные сервисы: ${isolatedServices.map(s => s.text).join(', ')}`
    });
  }

  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

export interface AutoFix {
  type: 'add-network' | 'add-volume' | 'add-image' | 'connect-service';
  blockId?: string;
  description: string;
}

export function suggestAutoFixes(blocks: any[], connections: any[]): AutoFix[] {
  const fixes: AutoFix[] = [];

  const containerBlocks = blocks.filter(b => b.type === 'container' || b.type === 'service');
  const databaseBlocks = blocks.filter(b => b.type === 'database');
  const networkBlocks = blocks.filter(b => b.type === 'network');

if (containerBlocks.length > 1 && networkBlocks.length === 0) {
    fixes.push({
      type: 'add-network',
      description: 'Добавить сеть для связи между контейнерами'
    });
  }

if (containerBlocks.length > 0 && databaseBlocks.length === 0) {
    fixes.push({
      type: 'add-network',
      description: 'Добавить базу данных для хранения данных'
    });
  }

containerBlocks.forEach(block => {
    if (!block.properties?.image && !block.properties?.build) {
      fixes.push({
        type: 'add-image',
        blockId: block.id,
        description: `Добавить Docker образ для контейнера "${block.text}"`
      });
    }
  });

databaseBlocks.forEach(block => {
    if (!block.properties?.volumes?.length && !block.properties?.storage) {
      fixes.push({
        type: 'add-volume',
        blockId: block.id,
        description: `Добавить хранилище для базы данных "${block.text}"`
      });
    }
  });

  return fixes;
}
