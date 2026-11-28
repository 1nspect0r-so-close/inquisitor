# ya300 — библиотека курсов

Веб-платформа для курсов и подготовки к экзаменам. Проект построен на Next.js App Router и Supabase: курсы, блоки и уроки загружаются из базы, а учебные материалы хранятся в Supabase Storage.

## Локальный запуск

Требуется Node.js 20.9 или новее.

1. Установите зависимости:

   ```bash
   npm install
   ```

2. Создайте `.env.local` в корне проекта на основе `.env.example` и укажите данные Supabase:

   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

   Значения находятся в настройках проекта Supabase. Не добавляйте `.env.local` в Git.

3. Если база ещё не настроена, выполните SQL-скрипты из `supabase/` в Supabase SQL Editor:
   - `lessons-schema.sql` — обязательные поля уроков и курсов;
   - `student-courses.sql` — поля курсов, ученики и назначения курсов;
   - `materials-storage.sql` — публичный бакет для PDF и политики загрузки.

4. Запустите сайт:

   ```bash
   npm run dev
   ```

   Откройте [http://localhost:3000](http://localhost:3000).

## Проверки и production-сборка

```bash
npm run lint
npm run build
npm start
```

## Переменные окружения

| Имя | Назначение |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL проекта Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Публичный ключ Supabase для клиентского приложения |

`NEXT_PUBLIC_` означает, что значение доступно в браузере. Никогда не используйте здесь service-role key или другие секретные ключи.

## Примечание по безопасности

Админ-пароль в текущей версии — только прототипная проверка на клиенте. Публичные политики Supabase также рассчитаны на демонстрационный режим. Перед использованием с реальными данными учеников настройте полноценную авторизацию и ограничьте RLS-политики.
