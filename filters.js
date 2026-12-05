// Инициализирует фильтры участников и работ после загрузки скрипта.
(function () {
    var PER_SLIDE = 4; // works per slide (2 x 2)
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Participant tags are maintained on the participant cards themselves.
    var source = document.querySelector('.works_source');
    var participantCarousel = document.querySelector('.works_carousel:not([data-filterable])');
    var participantFilters = document.querySelector('.people_filters');

    if (participantCarousel && participantFilters) {
        var participantCards = Array.prototype.slice.call(participantCarousel.querySelectorAll('.icon_card'));
        var participantTrack = participantCarousel.querySelector('.works_track');
        var participantActive = null;

        // Возвращает список тегов участника из его атрибута data-tags.
        function tagsOfParticipant(card) {
            return (card.getAttribute('data-tags') || '').split(',').map(
                // Убирает пробелы вокруг каждого тега.
                function (tag) { return tag.trim(); }
            ).filter(Boolean);
        }

        var participantTags = [];
        // Собирает уникальные теги участников в порядке первого появления.
        participantCards.forEach(function (card) {
            // Добавляет тег в общий список, только если его там ещё нет.
            tagsOfParticipant(card).forEach(function (tag) {
                if (participantTags.indexOf(tag) === -1) participantTags.push(tag);
            });
        });

        // Создаёт кнопку фильтра участника и добавляет её в панель.
        function makeParticipantChip(label, tag) {
            var chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'works_chip';
            chip.setAttribute('data-tag', tag === null ? '' : tag);
            chip.textContent = label;
            participantFilters.appendChild(chip);
        }

        makeParticipantChip('Все', null);
        // Создаёт кнопку для каждого найденного тега.
        participantTags.forEach(function (tag) {
            makeParticipantChip(tag, tag);
        });

        // Отбирает участников по тегу и заново собирает слайды карусели.
        function renderParticipants() {
            // При отсутствии активного тега оставляет всех участников.
            var filtered = participantCards.filter(function (card) {
                if (participantActive === null) return true;
                return tagsOfParticipant(card).indexOf(participantActive) !== -1;
            });

            participantTrack.innerHTML = '';
            for (var i = 0; i < filtered.length; i += 8) {
                var slide = document.createElement('div');
                slide.className = 'works_slide';
                var grid = document.createElement('div');
                grid.className = 'people_icon';
                // Клонирует карточки текущей группы в новый слайд.
                filtered.slice(i, i + 8).forEach(function (card) {
                    grid.appendChild(card.cloneNode(true));
                });
                slide.appendChild(grid);
                participantTrack.appendChild(slide);
            }

            // Обновляет визуальное и доступное состояние кнопок фильтра.
            Array.prototype.forEach.call(participantFilters.children, function (chip) {
                var tag = chip.getAttribute('data-tag');
                var on = (participantActive === null && tag === '') ||
                    tag === participantActive;
                chip.classList.toggle('is_active', on);
                chip.setAttribute('aria-pressed', on ? 'true' : 'false');
            });

            participantCarousel.dispatchEvent(new CustomEvent('carousel:refresh'));
        }

        // Выбирает тег участников и запускает обновление с учётом настройки анимации.
        function setParticipantFilter(tag) {
            participantActive = tag === '' ? null : tag;
            clearTimeout(participantCarousel._filterTimer);
            if (reduceMotion) {
                renderParticipants();
                return;
            }
            participantTrack.classList.add('is_switching');
            // Перерисовывает участников после короткого затухания карусели.
            participantCarousel._filterTimer = setTimeout(function () {
                renderParticipants();
                participantTrack.classList.remove('is_switching');
            }, 160);
        }

        // Передаёт выбранный тег из нажатой кнопки в фильтр участников.
        participantFilters.addEventListener('click', function (event) {
            var chip = event.target.closest('.works_chip');
            if (chip) setParticipantFilter(chip.getAttribute('data-tag'));
        });

        renderParticipants();
    }

    var carousel = document.querySelector('.works_carousel[data-filterable]');
    var filtersBox = document.querySelector('.works_filters:not(.people_filters)');
    if (!carousel || !filtersBox || !source) return;

    var track = carousel.querySelector('.works_track');
    var cards = Array.prototype.slice.call(source.querySelectorAll('.icon_card'));
    var active = null; // null = show everything
    var timer = null;

    // Возвращает список тегов работы из её data-tags.
    function tagsOf(card) {
        return (card.getAttribute('data-tags') || '')
            .split(',')
            .map(
                // Убирает пробелы вокруг тега работы.
                function (t) { return t.trim(); }
            )
            .filter(Boolean);
    }

    // Уникальные теги в порядке первого появления.
    var allTags = [];
    // Собирает уникальные теги для кнопок фильтра работ.
    cards.forEach(function (card) {
        // Добавляет тег работы в общий список, если он ещё не встречался.
        tagsOf(card).forEach(function (t) {
            if (allTags.indexOf(t) === -1) allTags.push(t);
        });
    });

    // Добавляет метки тегов и имя автора к карточке каждой работы.
    cards.forEach(function (card) {
        var tags = tagsOf(card);
        var author = (card.getAttribute('data-author') || '').trim();
        if (!tags.length && !author) return;

        var box = document.createElement('div');
        box.className = 'icon_tags';
        // Создаёт кликабельную метку для каждого тега работы.
        tags.forEach(function (t) {
            var pill = document.createElement('button');
            pill.type = 'button';
            pill.className = 'icon_tag';
            pill.setAttribute('data-tag', t);
            pill.textContent = t;
            box.appendChild(pill);
        });
        if (author) {
            var who = document.createElement('span');
            who.className = 'icon_tag icon_author';
            who.textContent = author;
            box.appendChild(who);
        }
        card.appendChild(box);
    });

    // Создаёт фильтры «Все» и по одному на каждый тег.
    // Создаёт кнопку фильтра работ и добавляет её в панель.
    function makeChip(label, tag) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'works_chip';
        chip.setAttribute('data-tag', tag === null ? '' : tag);
        chip.textContent = label;
        filtersBox.appendChild(chip);
    }
    makeChip('Все', null);
    // Добавляет кнопку для каждого уникального тега работ.
    allTags.forEach(function (t) { makeChip(t, t); });

    // Фильтрует работы, перестраивает слайды и обновляет состояние меток.
    function render() {
        // Выбирает все работы или только работы с активным тегом.
        var list = active === null ? cards : cards.filter(function (c) {
            return tagsOf(c).indexOf(active) !== -1;
        });

        track.innerHTML = '';
        for (var i = 0; i < list.length; i += PER_SLIDE) {
            var slide = document.createElement('div');
            slide.className = 'works_slide';
            var grid = document.createElement('div');
            grid.className = 'arts_icon';
            // Клонирует карточки текущей группы в новый слайд.
            list.slice(i, i + PER_SLIDE).forEach(function (c) {
                grid.appendChild(c.cloneNode(true));
            });
            slide.appendChild(grid);
            track.appendChild(slide);
        }

        // highlight the active filter in the chips and on the cards
        // Отмечает активную кнопку фильтра и синхронизирует её ARIA-состояние.
        Array.prototype.forEach.call(filtersBox.children, function (chip) {
            var tag = chip.getAttribute('data-tag');
            var on = (active === null && tag === '') || tag === active;
            chip.classList.toggle('is_active', on);
            chip.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        // Подсвечивает на карточках метки, соответствующие выбранному тегу.
        Array.prototype.forEach.call(track.querySelectorAll('.icon_tag[data-tag]'), function (pill) {
            pill.classList.toggle('is_active', pill.getAttribute('data-tag') === active);
        });

        carousel.dispatchEvent(new CustomEvent('carousel:refresh'));
    }

    // Меняет активный тег и запускает перерисовку с коротким переходом.
    function setFilter(tag) {
        var next = tag === '' ? null : tag;
        if (next === active) return;
        active = next;

        clearTimeout(timer);
        if (reduceMotion) { render(); return; }
        track.classList.add('is_switching');          // fade out
        // Перерисовывает работы после затухания карусели.
        timer = setTimeout(function () {
            render();
            track.classList.remove('is_switching');   // fade in
        }, 160);
    }

    // Применяет фильтр работ при нажатии на кнопку тега.
    filtersBox.addEventListener('click', function (e) {
        var chip = e.target.closest('.works_chip');
        if (chip) setFilter(chip.getAttribute('data-tag'));
    });

    // Применяет фильтр работ при нажатии на тег внутри карточки.
    track.addEventListener('click', function (e) {
        var pill = e.target.closest('.icon_tag[data-tag]');
        if (pill) setFilter(pill.getAttribute('data-tag'));
    });

    render();
})();
