const ru = new Map([["Compatibility Database","База совместимости"],
  ["App, version and Android report records for Super Duper. A catalogue is not a guarantee: each IPA revision is tested separately.","Проверки игр и приложений в «Шарлотке» на Android. Результат относится только к проверенной версии IPA."],
  ["Submit Android report","Отправить отчёт Android"],
  ["Publish authorised IPA","Опубликовать IPA с разрешения автора"],
  ["The catalogue stores compatibility data only. IPA files may be linked only when the rights holder has explicitly authorised a GitHub Release asset; private saves, account data and private logs are never published.","В каталоге хранятся данные о совместимости. Ссылки на IPA из GitHub Releases допустимы только с разрешения правообладателя. Личные сохранения, данные аккаунтов и приватные логи не публикуются."],
  ["Database summary","Сводка"],
  ["apps","приложений"],
  ["tested on Super Duper","проверено в «Шарлотке»"],
  ["touchHLE Android references","отчётов touchHLE для Android"],
  ["Catalogue filters","Фильтры каталога"],
  ["Search by app name, bundle identifier, developer or version","Поиск по названию, идентификатору, разработчику или версии"],
  ["For example, Infinity Blade","Например, Infinity Blade"],
  ["Genre","Жанр"],
  ["All genres","Все жанры"],
  ["Developer / publisher","Разработчик / издатель"],
  ["For example, Chair","Например, Chair"],
  ["Android compatibility status","Статус совместимости на Android"],
  ["CATALOGUE","КАТАЛОГ"],
  ["Android compatibility","Совместимость с Android"],
  ["App","Приложение"],
  ["Release","Год"],
  ["Developer / Publisher","Разработчик / издатель"],
  ["Android result","Результат на Android"],
  ["Last update","Обновлено"],
  ["No apps match the current filters.","Нет приложений по выбранным фильтрам."],
  ["Imported touchHLE data is an Android reference only, not a Super Duper verification. Source content is attributed under","Данные touchHLE приведены для справки и не подтверждают работу в «Шарлотке». Лицензия источника:"],
  ["; source screenshots are not mirrored.",". Снимки экрана из источника не копируются."],
  ["Source data, contribution guide and attribution","Данные, правила участия и авторство"],
  ["All apps","Все"],
  ["Untested","Не проверено"],
  ["Major issues","Серьёзные проблемы"],
  ["Verified","Проверено"],
  ["Green means the game reached a start screen, menu or gameplay without a known issue. Open the report to see how far the test went.","Зелёный значок означает, что игра дошла до выбора действий, меню или игрового процесса без известных проблем. В отчёте указано, до какого момента проверили игру."],
  ["Small issues","Небольшие проблемы"],
  ["Blocked","Не работает"],
  ["The compatibility database could not be loaded.","Не удалось загрузить базу совместимости."],
  ["← Back to compatibility catalogue","← К каталогу совместимости"],
  ["Loading compatibility record…","Загружаем карточку…"],
  ["Super Duper Android Compatibility","Совместимость «Шарлотки» на Android"],
  ["TEST HISTORY","ИСТОРИЯ ПРОВЕРОК"],
  ["Recent checks","Последние проверки"],
  ["These checks do not change the Android rating.","Эти наблюдения не меняют оценку на Android."],
  ["Version unconfirmed","Версия не подтверждена"],
  ["Recommended profile:","Рекомендуемый профиль:"],
  ["Super Duper Android report","Отчёт «Шарлотки» на Android"],
  ["Milestones","Этапы проверки"],
  ["Tested on","Устройства"],
  ["Reviewed player reports","Проверенные отчёты игроков"],
  ["Reviewed GitHub report ↗","Проверенный отчёт на GitHub ↗"],
  ["No Android touchHLE reference reports were imported for this app.","Для этой игры нет справочных отчётов touchHLE на Android."],
  ["Version","Версия"],
  ["touchHLE build","Сборка touchHLE"],
  ["Rating","Оценка"],
  ["Reported","Дата"],
  ["Remarks","Замечания"],
  ["Launch failed","Не запустилось"],
  ["Launch confirmed","Запуск подтверждён"],
  ["Gameplay blocked","Играть не удалось"],
  ["Gameplay confirmed","Игровой процесс подтверждён"],
  ["Playable with issues","Можно играть с оговорками"],
  ["Community report","Отчёт сообщества"],
  ["Emulator","Эмулятор"],
  ["Result","Результат"],
  ["Evidence","Подтверждение"],
  ["Open evidence ↗","Открыть источник ↗"],
  ["Recorded observation","Наблюдение"],
  ["Unresolved","Не установлена"],
  ["No source version metadata is available.","Нет сведений об исходных версиях."],
  ["Display name","Название"],
  ["Bundle identifier","Идентификатор приложения"],
  ["Minimum iOS","Минимальная iOS"],
  ["Best Android reference rating","Лучшая справочная оценка Android"],
  ["Last Android reference","Последний отчёт Android"],
  ["No approved Super Duper screenshots yet.","Одобренных снимков экрана пока нет."],
  ["AUTHORISED IPA","IPA С РАЗРЕШЕНИЯ АВТОРА"],
  ["Download authorised IPA","Скачать разрешённый IPA"],
  ["This archive is published by or with permission from","Правообладатель, разрешивший публикацию:"],
  ["No app was selected.","Выберите приложение."],
  ["The selected app does not exist in this catalogue.","Приложение не найдено в каталоге."],
  ["App name","Название"],
  ["Release year","Год выпуска"],
  ["Genres","Жанры"],
  ["Super Duper Android result","Результат в «Шарлотке» на Android"],
  ["Last Super Duper update","Обновление данных «Шарлотки»"],
  ["SOURCE METADATA","ДАННЫЕ ИСТОЧНИКА"],
  ["Versions","Версии"],
  ["Open source AppDB page ↗","Страница в AppDB ↗"],
  ["REFERENCE ONLY","ДЛЯ СПРАВКИ"],
  ["touchHLE Android reports","Отчёты touchHLE на Android"],
  ["Imported from touchHLE AppDB under CC BY 4.0. These are not Super Duper test results. Source screenshots are intentionally not mirrored.","Данные из touchHLE AppDB по лицензии CC BY 4.0. Они не относятся к тестам «Шарлотки». Исходные скриншоты не копируются."],
  ["EXTERNAL REFERENCE","ДРУГИЕ ЭМУЛЯТОРЫ"],
  ["Community compatibility evidence","Проверки сообщества"],
  ["These observations come from other emulator builds and are not Super Duper test results. They never change the Android status or rating shown above.","Проверки в других эмуляторах не влияют на статус и оценку «Шарлотки»."],
  ["Unknown developer / publisher","Разработчик и издатель неизвестны"],
  ["VERIFIED HERE","НАШИ ТЕСТЫ"],
  ["Super Duper Android reports","Отчёты «Шарлотки» на Android"],
  ["No rated Android report yet. Submit the first Android report for this app.","Оценок Android пока нет. Можно отправить первый отчёт."],
  ["OFFICIAL OR AUTHORISED","ОФИЦИАЛЬНЫЕ ЗАГРУЗКИ"],
  ["IPA downloads","Скачать IPA"],
  ["Verify the SHA-256 hash after downloading. Only archives whose distribution rights are documented are listed here.","Проверьте SHA-256 после скачивания. Здесь только архивы с подтверждённым правом распространения."],
  ["COMMUNITY MEDIA","МАТЕРИАЛЫ ИГРОКОВ"],
  ["Screenshots","Снимки экрана"],
  ["Add screenshot ↗","Добавить снимок ↗"],
  ["Use the report form to upload your own screenshot. It is shown here only after review.","Прикрепите свой скриншот к отчёту. Он появится после проверки."],
  ["Compatibility record unavailable","Карточка недоступна"],
  ["Return to the catalogue","Вернуться к каталогу"],
  ["launch","Запуск"],
  ["menu","Меню"],
  ["gameplay","Игра"],
  ["graphics","Графика"],
  ["audio","Звук"],
  ["input","Управление"],
  ["saves","Сохранения"],
  ["performance","Скорость"],
  ["stability","Стабильность"],
  ["progress","Прогресс"],
  ["controls","Управление"],
  ["startup","Запуск"],
  ["Action","Экшен"],
  ["Adventure","Приключения"],
  ["Arcade","Аркады"],
  ["Puzzle","Головоломки"],
  ["Racing","Гонки"],
  ["Sports","Спорт"],
  ["Strategy","Стратегии"],
  ["Simulation","Симуляторы"],
  ["Role Playing","Ролевые игры"],
  ["Family","Семейные"],
  ["Board","Настольные"],
  ["Card","Карточные"],
  ["Music","Музыка"],
  ["Games","Игры"],
  ["Casual","Казуальные"]]);

export function choose(value, saved, browser) {
  return [value,saved].find(v=>v==='ru'||v==='en') ?? (/^ru(?:-|$)/i.test(browser) ? 'ru' : 'en');
}
export function translate(text, lang) {
  return lang==='ru' ? ru.get(text) ?? text : text;
}
export function localizedRun(run, lang) {
  const local = lang==='ru' && run.ru;
  return local ? {...run, summary:local.summary, checks:local.checks, limits:local.limits} : run;
}
export function initLocale() {
  const url = new URL(location.href);
  let saved;
  try { saved = localStorage.getItem('sd-language'); } catch {}
  const lang = choose(url.searchParams.get('lang'), saved, navigator.language);
  const t = value=>translate(value,lang);
  const Russian = lang==='ru';
  document.documentElement.lang = lang;
  const picker = document.createElement('select');
  picker.className='lang-picker';
  picker.setAttribute('aria-label',Russian?'Язык':'Language');
  picker.add(new Option('English','en'));
  picker.add(new Option('Русский','ru'));
  picker.value=lang;
  picker.onchange=()=>{
    try { localStorage.setItem('sd-language',picker.value); } catch {}
    url.searchParams.set('lang',picker.value);
    location.assign(url.href);
  };
  function localize(root) {
    if (!Russian) return;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) {
      const node=walker.currentNode;
      if (node.parentElement.closest('code,script,option,[data-original]')) continue;
      const key=node.data.trim();
      if (ru.has(key)) node.data=node.data.replace(key,t(key));
    }
    for (const attr of ['placeholder','aria-label','data-label'])
      for (const el of root.querySelectorAll('['+attr+']')) el.setAttribute(attr,t(el.getAttribute(attr)));
  }
  localize(document.body);
  document.querySelector('main').prepend(picker);
  return {lang,t,Russian,localize};
}
