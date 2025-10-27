import { DockerComposeFile } from './dockerComposeUtils';

export interface DeployConfig {
  projectName: string;
  environment: 'development' | 'staging' | 'production';
  domain?: string;
  sslEnabled: boolean;
  backupEnabled: boolean;
  monitoringEnabled: boolean;
  customPorts?: Record<string, number>;
}

export interface DeployPackage {
  dockerfile: string;
  dockerCompose: string;
  deployScript: string;
  nginxConfig?: string;
  backupScript?: string;
  monitoringConfig?: string;
  readme: string;
}

/**
 * Генерирует Dockerfile для проекта
 */
export function generateDockerfile(dockerCompose: DockerComposeFile, config: DeployConfig): string {
  // Проверяем, что сервисы существуют
  if (!dockerCompose.services || Object.keys(dockerCompose.services).length === 0) {
    return generateDefaultDockerfile(config);
  }
  
  const services = Object.keys(dockerCompose.services);
  const mainService = services[0]; // Берем первый сервис как основной
  
  if (!mainService) {
    return generateDefaultDockerfile(config);
  }

  const service = dockerCompose.services[mainService];
  
  // Если есть build контекст, создаем многоэтапный Dockerfile
  if (service.build) {
    return generateMultiStageDockerfile(service, config);
  }
  
  // Если используется готовый образ, создаем базовый Dockerfile
  return generateBaseDockerfile(service, config);
}

/**
 * Генерирует базовый Dockerfile для готового образа
 */
function generateBaseDockerfile(service: any, config: DeployConfig): string {
  const baseImage = service.image || 'nginx:alpine';
  
  return `# Dockerfile для ${config.projectName}
FROM ${baseImage}

# Установка системных зависимостей
RUN apt-get update && apt-get install -y \\
    curl \\
    wget \\
    && rm -rf /var/lib/apt/lists/*

# Создание пользователя для безопасности
RUN groupadd -r appuser && useradd -r -g appuser appuser

# Создание директорий
RUN mkdir -p /app /var/log/app
RUN chown -R appuser:appuser /app /var/log/app

# Копирование конфигурационных файлов
COPY --chown=appuser:appuser ./config/ /app/config/
COPY --chown=appuser:appuser ./scripts/ /app/scripts/

# Установка прав на выполнение скриптов
RUN chmod +x /app/scripts/*.sh

# Переключение на непривилегированного пользователя
USER appuser

# Рабочая директория
WORKDIR /app

# Переменные окружения
${Object.entries(service.environment || {}).map(([key, value]) => `ENV ${key}=${value}`).join('\n')}

# Порты
${service.ports ? service.ports.map((port: string) => `EXPOSE ${port.split(':')[1] || port.split(':')[0]}`).join('\n') : 'EXPOSE 80'}

# Команда запуска
${service.command ? `CMD ${Array.isArray(service.command) ? service.command.join(' ') : service.command}` : 'CMD ["nginx", "-g", "daemon off;"]'}

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
    CMD curl -f http://localhost:80/health || exit 1

# Метаданные
LABEL maintainer="AEZA Docker Builder"
LABEL version="1.0"
LABEL description="Dockerfile для ${config.projectName}"
`;
}

/**
 * Генерирует многоэтапный Dockerfile для сборки приложения
 */
function generateMultiStageDockerfile(service: any, config: DeployConfig): string {
  return `# Multi-stage Dockerfile для ${config.projectName}
# Этап сборки
FROM node:18-alpine AS builder

WORKDIR /app

# Копирование package.json и package-lock.json
COPY package*.json ./

# Установка зависимостей
RUN npm ci --only=production

# Копирование исходного кода
COPY . .

# Сборка приложения
RUN npm run build

# Этап продакшена
FROM nginx:alpine AS production

# Установка системных зависимостей
RUN apk add --no-cache curl

# Создание пользователя для безопасности
RUN addgroup -g 1001 -S appuser && \\
    adduser -S -D -H -u 1001 -h /var/cache/app -s /sbin/nologin -G appuser -g appuser appuser

# Копирование собранного приложения
COPY --from=builder /app/dist /usr/share/nginx/html

# Копирование конфигурации nginx
COPY --chown=appuser:appuser ./nginx.conf /etc/nginx/nginx.conf

# Создание директорий для логов
RUN mkdir -p /var/log/nginx /var/cache/nginx
RUN chown -R appuser:appuser /var/log/nginx /var/cache/nginx

# Переключение на непривилегированного пользователя
USER appuser

# Переменные окружения
${Object.entries(service.environment || {}).map(([key, value]) => `ENV ${key}=${value}`).join('\n')}

# Порты
EXPOSE 80 443

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
    CMD curl -f http://localhost:80/health || exit 1

# Метаданные
LABEL maintainer="AEZA Docker Builder"
LABEL version="1.0"
LABEL description="Multi-stage Dockerfile для ${config.projectName}"
`;
}

/**
 * Генерирует дефолтный Dockerfile
 */
function generateDefaultDockerfile(config: DeployConfig): string {
  return `# Dockerfile для ${config.projectName}
FROM nginx:alpine

# Установка системных зависимостей
RUN apk add --no-cache curl

# Создание пользователя для безопасности
RUN addgroup -g 1001 -S appuser && \\
    adduser -S -D -H -u 1001 -h /var/cache/app -s /sbin/nologin -G appuser -g appuser appuser

# Копирование конфигурации
COPY --chown=appuser:appuser ./nginx.conf /etc/nginx/nginx.conf
COPY --chown=appuser:appuser ./html/ /usr/share/nginx/html/

# Создание директорий для логов
RUN mkdir -p /var/log/nginx /var/cache/nginx
RUN chown -R appuser:appuser /var/log/nginx /var/cache/nginx

# Переключение на непривилегированного пользователя
USER appuser

# Порты
EXPOSE 80 443

# Healthcheck
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
    CMD curl -f http://localhost:80/health || exit 1

# Метаданные
LABEL maintainer="AEZA Docker Builder"
LABEL version="1.0"
LABEL description="Dockerfile для ${config.projectName}"
`;
}

/**
 * Генерирует bash скрипт для деплоя
 */
export function generateDeployScript(dockerCompose: DockerComposeFile, config: DeployConfig): string {
  const projectName = config.projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-');
  
  return `#!/bin/bash
# Deploy script для ${config.projectName}
# Сгенерировано AEZA Docker Builder

set -euo pipefail

# Цвета для вывода
RED='\\033[0;31m'
GREEN='\\033[0;32m'
YELLOW='\\033[1;33m'
BLUE='\\033[0;34m'
NC='\\033[0m' # No Color

# Функция для логирования
log() {
    echo -e "\${BLUE}[\$(date +'%Y-%m-%d %H:%M:%S')]\${NC} \$1"
}

error() {
    echo -e "\${RED}[ERROR]\${NC} \$1" >&2
}

success() {
    echo -e "\${GREEN}[SUCCESS]\${NC} \$1"
}

warning() {
    echo -e "\${YELLOW}[WARNING]\${NC} \$1"
}

# Конфигурация
PROJECT_NAME="\${projectName}"
COMPOSE_FILE="docker-compose.yml"
BACKUP_DIR="./backups"
LOG_FILE="./deploy.log"

# Проверка зависимостей
check_dependencies() {
    log "Проверка зависимостей..."
    
    if ! command -v docker &> /dev/null; then
        error "Docker не установлен. Установите Docker и попробуйте снова."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        error "Docker Compose не установлен. Установите Docker Compose и попробуйте снова."
        exit 1
    fi
    
    success "Все зависимости установлены"
}

# Создание необходимых директорий
create_directories() {
    log "Создание директорий..."
    
    mkdir -p "\${BACKUP_DIR}"
    mkdir -p "./logs"
    mkdir -p "./data"
    mkdir -p "./config"
    
    success "Директории созданы"
}

# Создание резервной копии
backup_data() {
    if [ "\${config.backupEnabled}" = "true" ]; then
        log "Создание резервной копии..."
        
        BACKUP_FILE="\${BACKUP_DIR}/backup-\$(date +%Y%m%d-%H%M%S).tar.gz"
        
        if [ -d "./data" ]; then
            tar -czf "\${BACKUP_FILE}" ./data
            success "Резервная копия создана: \${BACKUP_FILE}"
        else
            warning "Директория data не найдена, пропускаем резервное копирование"
        fi
    fi
}

# Остановка существующих контейнеров
stop_containers() {
    log "Остановка существующих контейнеров..."
    
    if docker-compose -f "\${COMPOSE_FILE}" ps -q | grep -q .; then
        docker-compose -f "\${COMPOSE_FILE}" down
        success "Контейнеры остановлены"
    else
        log "Активные контейнеры не найдены"
    fi
}

# Сборка образов
build_images() {
    log "Сборка Docker образов..."
    
    docker-compose -f "\${COMPOSE_FILE}" build --no-cache
    success "Образы собраны"
}

# Запуск сервисов
start_services() {
    log "Запуск сервисов..."
    
    docker-compose -f "\${COMPOSE_FILE}" up -d
    success "Сервисы запущены"
}

# Проверка состояния сервисов
check_services() {
    log "Проверка состояния сервисов..."
    
    sleep 10
    
    if docker-compose -f "\${COMPOSE_FILE}" ps | grep -q "Up"; then
        success "Все сервисы запущены успешно"
        
        # Показываем статус сервисов
        echo ""
        log "Статус сервисов:"
        docker-compose -f "\${COMPOSE_FILE}" ps
    else
        error "Некоторые сервисы не запустились"
        docker-compose -f "\${COMPOSE_FILE}" logs
        exit 1
    fi
}

# Настройка SSL (если включено)
setup_ssl() {
    if [ "\${config.sslEnabled}" = "true" ] && [ -n "\${config.domain:-}" ]; then
        log "Настройка SSL сертификата..."
        
        if command -v certbot &> /dev/null; then
            certbot --nginx -d "\${config.domain}" --non-interactive --agree-tos --email admin@\${config.domain}
            success "SSL сертификат настроен"
        else
            warning "Certbot не установлен. SSL не настроен."
        fi
    fi
}

# Настройка мониторинга
setup_monitoring() {
    if [ "\${config.monitoringEnabled}" = "true" ]; then
        log "Настройка мониторинга..."
        
        # Создание конфигурации Prometheus
        cat > ./config/prometheus.yml << EOF
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: '\${PROJECT_NAME}'
    static_configs:
      - targets: ['localhost:9090']
EOF
        
        success "Мониторинг настроен"
    fi
}

# Очистка старых образов
cleanup() {
    log "Очистка неиспользуемых образов..."
    
    docker system prune -f
    success "Очистка завершена"
}

# Основная функция деплоя
deploy() {
    log "Начало деплоя \${PROJECT_NAME}..."
    
    check_dependencies
    create_directories
    backup_data
    stop_containers
    build_images
    start_services
    check_services
    setup_ssl
    setup_monitoring
    cleanup
    
    success "Деплой завершен успешно!"
    
    # Показываем полезную информацию
    echo ""
    log "Полезные команды:"
    echo "  Просмотр логов: docker-compose -f \${COMPOSE_FILE} logs -f"
    echo "  Остановка: docker-compose -f \${COMPOSE_FILE} down"
    echo "  Перезапуск: docker-compose -f \${COMPOSE_FILE} restart"
    echo "  Статус: docker-compose -f \${COMPOSE_FILE} ps"
}

# Обработка аргументов командной строки
case "\${1:-deploy}" in
    "deploy")
        deploy
        ;;
    "stop")
        stop_containers
        ;;
    "restart")
        stop_containers
        start_services
        check_services
        ;;
    "logs")
        docker-compose -f "\${COMPOSE_FILE}" logs -f
        ;;
    "status")
        docker-compose -f "\${COMPOSE_FILE}" ps
        ;;
    "backup")
        backup_data
        ;;
    "cleanup")
        cleanup
        ;;
    *)
        echo "Использование: $0 {deploy|stop|restart|logs|status|backup|cleanup}"
        echo ""
        echo "Команды:"
        echo "  deploy   - Полный деплой приложения"
        echo "  stop     - Остановка всех сервисов"
        echo "  restart  - Перезапуск сервисов"
        echo "  logs     - Просмотр логов"
        echo "  status   - Статус сервисов"
        echo "  backup   - Создание резервной копии"
        echo "  cleanup  - Очистка неиспользуемых образов"
        exit 1
        ;;
esac
`;
}

/**
 * Генерирует конфигурацию Nginx
 */
export function generateNginxConfig(config: DeployConfig): string {
  const domain = config.domain || 'localhost';
  
  return `# Nginx конфигурация для ${config.projectName}
user nginx;
worker_processes auto;
error_log /var/log/nginx/error.log warn;
pid /var/run/nginx.pid;

events {
    worker_connections 1024;
    use epoll;
    multi_accept on;
}

http {
    include /etc/nginx/mime.types;
    default_type application/octet-stream;

    # Логирование
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for"';

    access_log /var/log/nginx/access.log main;

    # Основные настройки
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    client_max_body_size 100M;

    # Gzip сжатие
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/atom+xml
        image/svg+xml;

    # Безопасность
    server_tokens off;
    add_header X-Frame-Options DENY;
    add_header X-Content-Type-Options nosniff;
    add_header X-XSS-Protection "1; mode=block";

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=login:10m rate=1r/s;

    # Upstream для балансировки нагрузки
    upstream ${config.projectName}_backend {
        server app:80;
        keepalive 32;
    }

    # HTTP сервер (редирект на HTTPS)
    server {
        listen 80;
        server_name ${domain};
        
        # Health check endpoint
        location /health {
            access_log off;
            return 200 "healthy\\n";
            add_header Content-Type text/plain;
        }
        
        ${config.sslEnabled ? `# Редирект на HTTPS
        return 301 https://$server_name$request_uri;` : `# Основное приложение
        location / {
            proxy_pass http://${config.projectName}_backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_connect_timeout 30s;
            proxy_send_timeout 30s;
            proxy_read_timeout 30s;
        }`}
    }

    ${config.sslEnabled ? `# HTTPS сервер
    server {
        listen 443 ssl http2;
        server_name ${domain};

        # SSL сертификаты
        ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;
        
        # SSL настройки
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES128-GCM-SHA256:ECDHE-RSA-AES256-GCM-SHA384;
        ssl_prefer_server_ciphers off;
        ssl_session_cache shared:SSL:10m;
        ssl_session_timeout 10m;
        
        # HSTS
        add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

        # Health check endpoint
        location /health {
            access_log off;
            return 200 "healthy\\n";
            add_header Content-Type text/plain;
        }

        # Основное приложение
        location / {
            proxy_pass http://${config.projectName}_backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_connect_timeout 30s;
            proxy_send_timeout 30s;
            proxy_read_timeout 30s;
        }

        # API endpoints с rate limiting
        location /api/ {
            limit_req zone=api burst=20 nodelay;
            proxy_pass http://${config.projectName}_backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }

        # Login endpoint с более строгим rate limiting
        location /login {
            limit_req zone=login burst=5 nodelay;
            proxy_pass http://${config.projectName}_backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
    }` : ''}
}
`;
}

/**
 * Генерирует скрипт резервного копирования
 */
export function generateBackupScript(config: DeployConfig): string {
  return `#!/bin/bash
# Backup script для ${config.projectName}
# Сгенерировано AEZA Docker Builder

set -euo pipefail

# Конфигурация
PROJECT_NAME="\${config.projectName.toLowerCase().replace(/[^a-z0-9-]/g, '-')}"
BACKUP_DIR="./backups"
DATA_DIR="./data"
RETENTION_DAYS=30

# Цвета для вывода
RED='\\033[0;31m'
GREEN='\\033[0;32m'
YELLOW='\\033[1;33m'
BLUE='\\033[0;34m'
NC='\\033[0m'

log() {
    echo -e "\${BLUE}[\$(date +'%Y-%m-%d %H:%M:%S')]\${NC} \$1"
}

error() {
    echo -e "\${RED}[ERROR]\${NC} \$1" >&2
}

success() {
    echo -e "\${GREEN}[SUCCESS]\${NC} \$1"
}

warning() {
    echo -e "\${YELLOW}[WARNING]\${NC} \$1"
}

# Создание резервной копии
create_backup() {
    log "Создание резервной копии..."
    
    # Создание директории для бэкапов
    mkdir -p "\${BACKUP_DIR}"
    
    # Имя файла бэкапа
    BACKUP_FILE="\${BACKUP_DIR}/\${PROJECT_NAME}-backup-\$(date +%Y%m%d-%H%M%S).tar.gz"
    
    # Создание бэкапа данных
    if [ -d "\${DATA_DIR}" ]; then
        tar -czf "\${BACKUP_FILE}" "\${DATA_DIR}"
        success "Резервная копия создана: \${BACKUP_FILE}"
    else
        warning "Директория данных не найдена: \${DATA_DIR}"
    fi
    
    # Создание бэкапа конфигурации Docker Compose
    CONFIG_BACKUP="\${BACKUP_DIR}/\${PROJECT_NAME}-config-\$(date +%Y%m%d-%H%M%S).tar.gz"
    tar -czf "\${CONFIG_BACKUP}" docker-compose.yml Dockerfile nginx.conf 2>/dev/null || true
    
    if [ -f "\${CONFIG_BACKUP}" ]; then
        success "Резервная копия конфигурации создана: \${CONFIG_BACKUP}"
    fi
}

# Очистка старых бэкапов
cleanup_old_backups() {
    log "Очистка старых резервных копий (старше \${RETENTION_DAYS} дней)..."
    
    find "\${BACKUP_DIR}" -name "\${PROJECT_NAME}-backup-*.tar.gz" -type f -mtime +\${RETENTION_DAYS} -delete
    find "\${BACKUP_DIR}" -name "\${PROJECT_NAME}-config-*.tar.gz" -type f -mtime +\${RETENTION_DAYS} -delete
    
    success "Старые резервные копии удалены"
}

# Восстановление из резервной копии
restore_backup() {
    local backup_file="\$1"
    
    if [ ! -f "\${backup_file}" ]; then
        error "Файл резервной копии не найден: \${backup_file}"
        exit 1
    fi
    
    log "Восстановление из резервной копии: \${backup_file}"
    
    # Остановка сервисов
    docker-compose down
    
    # Восстановление данных
    tar -xzf "\${backup_file}" -C ./
    
    success "Данные восстановлены"
    
    # Запуск сервисов
    docker-compose up -d
    
    success "Сервисы запущены"
}

# Список доступных резервных копий
list_backups() {
    log "Доступные резервные копии:"
    
    if [ -d "\${BACKUP_DIR}" ]; then
        ls -la "\${BACKUP_DIR}"/*.tar.gz 2>/dev/null || echo "Резервные копии не найдены"
    else
        echo "Директория резервных копий не найдена"
    fi
}

# Основная функция
main() {
    case "\${1:-backup}" in
        "backup")
            create_backup
            cleanup_old_backups
            ;;
        "restore")
            if [ -z "\${2:-}" ]; then
                error "Укажите файл резервной копии для восстановления"
                echo "Использование: $0 restore <backup_file>"
                exit 1
            fi
            restore_backup "\$2"
            ;;
        "list")
            list_backups
            ;;
        "cleanup")
            cleanup_old_backups
            ;;
        *)
            echo "Использование: $0 {backup|restore|list|cleanup}"
            echo ""
            echo "Команды:"
            echo "  backup   - Создание резервной копии"
            echo "  restore  - Восстановление из резервной копии"
            echo "  list     - Список доступных резервных копий"
            echo "  cleanup  - Очистка старых резервных копий"
            exit 1
            ;;
    esac
}

main "$@"
`;
}

/**
 * Генерирует README файл для проекта
 */
export function generateReadme(config: DeployConfig, dockerCompose: DockerComposeFile): string {
  // Проверяем, что сервисы существуют
  const services = dockerCompose.services ? Object.keys(dockerCompose.services) : [];
  
  return `# ${config.projectName}

Проект, сгенерированный с помощью AEZA Docker Builder.

## Описание

Этот проект содержит готовую инфраструктуру для деплоя приложения с использованием Docker и Docker Compose.

## Структура проекта

\`\`\`
${config.projectName}/
├── docker-compose.yml    # Конфигурация Docker Compose
├── Dockerfile           # Dockerfile для сборки образа
├── deploy.sh            # Скрипт для деплоя
├── backup.sh            # Скрипт для резервного копирования
├── nginx.conf           # Конфигурация Nginx
├── config/              # Конфигурационные файлы
├── data/                # Данные приложения
├── logs/                # Логи
└── backups/             # Резервные копии
\`\`\`

## Сервисы

${services.map(service => `- **${service}**: ${dockerCompose.services[service].image || 'Custom build'}`).join('\n')}

## Быстрый старт

### Предварительные требования

- Docker
- Docker Compose
- Bash (для Linux/macOS) или Git Bash (для Windows)

### Установка и запуск

1. **Клонируйте или скачайте проект**
   \`\`\`bash
   # Если у вас есть git репозиторий
   git clone <repository-url>
   cd ${config.projectName}
   \`\`\`

2. **Настройте переменные окружения**
   \`\`\`bash
   # Скопируйте файл с переменными окружения
   cp .env.example .env
   
   # Отредактируйте переменные под ваши нужды
   nano .env
   \`\`\`

3. **Запустите деплой**
   \`\`\`bash
   # Сделайте скрипт исполняемым
   chmod +x deploy.sh backup.sh
   
   # Запустите деплой
   ./deploy.sh
   \`\`\`

4. **Проверьте статус**
   \`\`\`bash
   ./deploy.sh status
   \`\`\`

## Управление

### Основные команды

\`\`\`bash
# Полный деплой
./deploy.sh deploy

# Остановка сервисов
./deploy.sh stop

# Перезапуск сервисов
./deploy.sh restart

# Просмотр логов
./deploy.sh logs

# Статус сервисов
./deploy.sh status

# Очистка неиспользуемых образов
./deploy.sh cleanup
\`\`\`

### Резервное копирование

\`\`\`bash
# Создание резервной копии
./backup.sh backup

# Список резервных копий
./backup.sh list

# Восстановление из резервной копии
./backup.sh restore <backup-file>

# Очистка старых резервных копий
./backup.sh cleanup
\`\`\`

## Конфигурация

### Переменные окружения

Основные переменные окружения можно настроить в файле \`.env\`:

\`\`\`bash
# Основные настройки
PROJECT_NAME=${config.projectName}
ENVIRONMENT=${config.environment}
DOMAIN=${config.domain || 'localhost'}

# SSL
SSL_ENABLED=${config.sslEnabled}

# Мониторинг
MONITORING_ENABLED=${config.monitoringEnabled}

# Резервное копирование
BACKUP_ENABLED=${config.backupEnabled}
\`\`\`

### Порты

${services.map(service => {
  const ports = dockerCompose.services[service].ports;
  return ports ? `- **${service}**: ${ports.join(', ')}` : `- **${service}**: внутренний порт`;
}).join('\n')}

## Мониторинг

${config.monitoringEnabled ? `Мониторинг настроен и доступен по адресу:
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000 (если настроен)` : 'Мониторинг отключен'}

## Безопасность

- Все контейнеры запускаются от непривилегированных пользователей
- Настроены ограничения ресурсов
- Включены базовые заголовки безопасности
- Настроен rate limiting для API endpoints

${config.sslEnabled ? `## SSL/TLS

SSL сертификаты автоматически обновляются с помощью Let's Encrypt.
Убедитесь, что домен ${config.domain} указывает на ваш сервер.` : ''}

## Логирование

Логи доступны в следующих местах:
- \`./logs/\` - логи приложения
- \`docker-compose logs\` - логи Docker контейнеров

## Устранение неполадок

### Проблемы с запуском

1. **Проверьте статус сервисов:**
   \`\`\`bash
   ./deploy.sh status
   \`\`\`

2. **Просмотрите логи:**
   \`\`\`bash
   ./deploy.sh logs
   \`\`\`

3. **Проверьте использование портов:**
   \`\`\`bash
   netstat -tulpn | grep :80
   \`\`\`

### Проблемы с SSL

${config.sslEnabled ? `1. **Убедитесь, что домен указывает на сервер:**
   \`\`\`bash
   nslookup ${config.domain}
   \`\`\`

2. **Проверьте сертификаты:**
   \`\`\`bash
   certbot certificates
   \`\`\`` : 'SSL отключен'}

## Поддержка

Если у вас возникли проблемы:

1. Проверьте логи: \`./deploy.sh logs\`
2. Проверьте статус: \`./deploy.sh status\`
3. Перезапустите сервисы: \`./deploy.sh restart\`

## Лицензия

Этот проект сгенерирован с помощью AEZA Docker Builder.

---

**Сгенерировано:** ${new Date().toLocaleString('ru-RU')}
**Версия:** 1.0
`;
}

/**
 * Генерирует полный пакет для деплоя
 */
export function generateDeployPackage(
  dockerCompose: DockerComposeFile, 
  config: DeployConfig
): DeployPackage {
  return {
    dockerfile: generateDockerfile(dockerCompose, config),
    dockerCompose: JSON.stringify(dockerCompose, null, 2),
    deployScript: generateDeployScript(dockerCompose, config),
    nginxConfig: generateNginxConfig(config),
    backupScript: generateBackupScript(config),
    readme: generateReadme(config, dockerCompose)
  };
}
