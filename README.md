# Library Inquisitorium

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

3. Выполните SQL-скрипты из `supabase/` в Supabase SQL Editor:
   - `lessons-schema.sql` — обязательные поля уроков и курсов;
   - `student-courses.sql` — профили учеников, Auth-связь, роли, назначения курсов и RLS;
   - `course-crud-cascade.sql` — каскадное удаление курсов, блоков, уроков и назначений;
   - `materials-storage.sql` — приватный бакет для PDF и Storage-политики.

4. В Supabase → Authentication → URL Configuration добавьте адрес приложения в Site URL и Redirect URLs, включая `http://localhost:3000/auth/callback` для локального подтверждения регистрации.

5. Запустите сайт:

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

## Аккаунты и доступ

- Создайте аккаунт через `/register`; после подтверждения email войдите через `/login`. Auth-триггер автоматически создаёт запись в `students`; существующие записи скрипт связывает с аккаунтами по email.
- После регистрации вручную назначьте себе роль администратора в Supabase SQL Editor:

  ```sql
  UPDATE public.students
  SET role = 'admin'
  WHERE auth_id = (
    SELECT id FROM auth.users WHERE lower(email) = lower('you@example.com')
  );
  ```

- `/admin` доступен только пользователям с ролью `admin`. Ученики видят курсы, блоки, уроки и назначения только для своих курсов.
- Материалы хранятся в приватном бакете; читать их могут авторизованные пользователи, загружать — только администраторы. Ссылки выдаются временными signed URLs.
