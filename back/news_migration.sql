-- Миграция для уже существующей базы copper_db: добавляет таблицу новостей.
-- Выполните один раз в DBeaver/psql, если база была создана до обновления проекта.
CREATE TABLE IF NOT EXISTS news (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(150) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    date_text VARCHAR(50) NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    excerpt TEXT NOT NULL
);

INSERT INTO news (slug, title, date_text, image_url, excerpt) VALUES
('efirnye-masla-dlya-uluchsheniya-sna', 'Эфирные масла для улучшения сна', '27.10.21', 'images/figma/news-1.webp', 'Пользу эфирных масел трудно переоценить. Они полезны для человека, но для домашних животных есть нюансы.'),
('kak-vybrat-distillyator', 'Как выбрать первый дистиллятор', '19.10.21', 'images/figma/news-2.webp', 'Объём перегонного куба, мощность нагрева и тип холодильника — три параметра, от которых зависит результат.'),
('uhod-za-mednoj-posudoj', 'Уход за медной посудой', '11.10.21', 'images/figma/news-3.webp', 'Медь — живой металл, который красиво стареет. Несколько правил помогут сохранить блеск посуды.'),
('novaya-kollekciya-alambikov', 'Новая коллекция аламбиков', '03.10.21', 'images/figma/news-4.webp', 'Мы обновили линейку шарантских аламбиков: улучшенная конденсация и новые размеры.')
ON CONFLICT (slug) DO NOTHING;
