// ============================================================================
// СЕРВЕР АЛЬЯНСА «ГАРМОНИЯ» V7.0
// Роли: Владелец / Офицер / Боец | Автосохранение | Матрица 65 героев
// ============================================================================

const SHEET_PLAYERS       = '👥 База_и_Пароли';
const SHEET_HEROES        = '🦸‍♂️ Арсенал_Героев';
const SHEET_LOGS          = '🕵️ Логи_Безопасности';
const SHEET_ANNOUNCEMENTS  = '📢 Объявления';
const SHEET_EVENT_CONFIGS  = '⚙️ Настройки_Ивентов';

function getEventConfigsSheet(ss) {
  let cSheet = ss.getSheetByName(SHEET_EVENT_CONFIGS);
  if (!cSheet) {
    cSheet = ss.insertSheet(SHEET_EVENT_CONFIGS);
    cSheet.getRange(1, 1, 1, 4).setValues([['Ключ', 'Обновлено', 'Автор', 'JSON_Настроек']])
      .setFontWeight('bold')
      .setBackground('#1e293b')
      .setFontColor('#38bdf8');
    cSheet.setFrozenRows(1);
  }
  return cSheet;
}

function getAnnouncementsSheet(ss) {
  let aSheet = ss.getSheetByName(SHEET_ANNOUNCEMENTS);
  if (!aSheet) {
    aSheet = ss.insertSheet(SHEET_ANNOUNCEMENTS);
    const headers = ['ID', 'Получатель', 'Автор', 'Дата и время (МСК)', 'Текст'];
    aSheet.getRange(1, 1, 1, headers.length).setValues([headers])
      .setFontWeight('bold')
      .setBackground('#1e293b')
      .setFontColor('#38bdf8');
    aSheet.setFrozenRows(1);
  }
  return aSheet;
}

function getLatestAnnouncementForUser(ss, userAlliance) {
  const aSheet = ss.getSheetByName(SHEET_ANNOUNCEMENTS);
  if (!aSheet || aSheet.getLastRow() < 2) return null;
  const rows = aSheet.getDataRange().getValues();
  for (let i = rows.length - 1; i >= 1; i--) {
    const target = String(rows[i][1] || '').trim();
    const text = String(rows[i][4] || '').trim();
    if (!text) continue;
    if (target === 'Все' || target === userAlliance) {
      return {
        id: String(rows[i][0] || ''),
        target: target,
        author: String(rows[i][2] || 'Штаб'),
        time: String(rows[i][3] || ''),
        text: text
      };
    }
  }
  return null;
}

const ALL_HEROES_LIST = [
  { key: 'смит', name: 'Смит', gen: 1 },
  { key: 'юджин', name: 'Юджин', gen: 1 },
  { key: 'чарли', name: 'Чарли', gen: 1 },
  { key: 'клорис', name: 'Клорис', gen: 1 },
  { key: 'сергей', name: 'Сергей', gen: 1 },
  { key: 'джесси', name: 'Джесси', gen: 1 },
  { key: 'патрик', name: 'Патрик', gen: 1 },
  { key: 'лумак_бокан', name: 'Лумак Бокан', gen: 1 },
  { key: 'лин_сюэ', name: 'Лин Сюэ', gen: 1 },
  { key: 'джина', name: 'Джина', gen: 1 },
  { key: 'бахити', name: 'Бахити', gen: 1 },
  { key: 'джассер', name: 'Джассер', gen: 1 },
  { key: 'со_юн', name: 'Со Юн', gen: 1 },
  { key: 'наталия', name: 'Наталия', gen: 1 },
  { key: 'молли', name: 'Молли', gen: 1 },
  { key: 'джеронимо', name: 'Джеронимо', gen: 1 },
  { key: 'зинман', name: 'Зинман', gen: 1 },
  { key: 'флинт', name: 'Флинт', gen: 2 },
  { key: 'филли', name: 'Филли', gen: 2 },
  { key: 'алонсо', name: 'Алонсо', gen: 2 },
  { key: 'логан', name: 'Логан', gen: 3 },
  { key: 'миа', name: 'Мия', gen: 3 },
  { key: 'грег', name: 'Грег', gen: 3 },
  { key: 'яхмос', name: 'Яхмос', gen: 4 },
  { key: 'рейна', name: 'Райна', gen: 4 },
  { key: 'линн', name: 'Линн', gen: 4 },
  { key: 'гектор', name: 'Гектор', gen: 5 },
  { key: 'нора', name: 'Нора', gen: 5 },
  { key: 'гвен', name: 'Гвен', gen: 5 },
  { key: 'ву_минг', name: 'Ву Минг', gen: 6 },
  { key: 'рене', name: 'Рене', gen: 6 },
  { key: 'уэйн', name: 'Уэйн', gen: 6 },
  { key: 'эдит', name: 'Эдит', gen: 7 },
  { key: 'гордон', name: 'Гордон', gen: 7 },
  { key: 'брэдли', name: 'Брэдли', gen: 7 },
  { key: 'гатот', name: 'Гатот', gen: 8 },
  { key: 'соня', name: 'Соня', gen: 8 },
  { key: 'гендрик', name: 'Гендрик', gen: 8 },
  { key: 'магнус', name: 'Магнус', gen: 9 },
  { key: 'фред', name: 'Фред', gen: 9 },
  { key: 'ксура', name: 'Ксура', gen: 9 },
  { key: 'грегори', name: 'Грегори', gen: 10 },
  { key: 'фрея', name: 'Фрея', gen: 10 },
  { key: 'бланшет', name: 'Бланшет', gen: 10 },
  { key: 'элеонора', name: 'Элеонора', gen: 11 },
  { key: 'ллойд', name: 'Ллойд', gen: 11 },
  { key: 'руфус', name: 'Руфус', gen: 11 },
  { key: 'гервор', name: 'Гервор', gen: 12 },
  { key: 'карол', name: 'Карол', gen: 12 },
  { key: 'лигейя', name: 'Лигейя', gen: 12 },
  { key: 'гисела', name: 'Гисела', gen: 13 },
  { key: 'флора', name: 'Флора', gen: 13 },
  { key: 'вулканс', name: 'Вулканс', gen: 13 },
  { key: 'элиф', name: 'Элиф', gen: 14 },
  { key: 'доминик', name: 'Доминик', gen: 14 },
  { key: 'кара', name: 'Кара', gen: 14 },
  { key: 'хэнк', name: 'Хэнк', gen: 15 },
  { key: 'эстрелла', name: 'Эстрелла', gen: 15 },
  { key: 'вивека', name: 'Вивека', gen: 15 },
  { key: 'сейгель', name: 'Сейгель', gen: 16 },
  { key: 'урсар', name: 'Урсар', gen: 16 },
  { key: 'эйслинг', name: 'Эйслинг', gen: 16 },
  { key: 'эйден', name: 'Эйден', gen: 17 },
  { key: 'берта', name: 'Берта', gen: 17 },
  { key: 'элеанор', name: 'Элеанор', gen: 17 }
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('🛡️ Альянс Гармония')
    .addItem('⚙️ Создать чистую базу с нуля (V7)', 'setupCleanHarmonyServer')
    .addItem('📋 Обновить выпадающие списки (Альянс, Роль, Статус)', 'applySheetValidations')
    .addItem('🔑 Сгенерировать пароли для новых игроков', 'generateMissingPasswordsInSheet')
    .addItem('🔄 Пересобрать лист Арсенал_Героев из базы', 'rebuildAllHeroesSheet')
    .addItem('🎨 Включить подсветку дублей паролей', 'applyDuplicatePasswordHighlight')
    .addSeparator()
    .addItem('📚 Создать / обновить лист «База знаний»', 'setupKnowledgeBaseSheet')
    .addItem('📥 Импортировать всё с belayamgla.ru', 'importAllFromBelayaMgla')
    .addItem('🔗 Добавить / обновить 1 статью по ссылке', 'importSingleArticleByUrlPrompt')
    .addItem('🧹 Сбросить кэш «Базы знаний»', 'clearKnowledgeBaseCache')
    .addToUi();
}

function nowMsk() {
  return Utilities.formatDate(new Date(), 'Europe/Moscow', 'dd.MM.yyyy HH:mm:ss');
}

function normalizeRole(roleRaw) {
  const r = String(roleRaw || '').trim().toLowerCase();
  if (r.includes('владел') || r === 'owner' || r.includes('r5')) return 'Владелец';
  if (r.includes('офиц') || r === 'officer' || r.includes('r4')) return 'Офицер';
  return 'Боец';
}

function generateUniquePassCode(prefix = 'FGT', existingSet = null) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    let part1 = '';
    let part2 = '';
    for (let i = 0; i < 3; i++) {
      part1 += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    for (let i = 0; i < 5; i++) {
      part2 += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    code = part1 + '-' + part2;
  } while (existingSet && existingSet.has(code));
  if (existingSet) existingSet.add(code);
  return code;
}

function setupCleanHarmonyServer() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const tempSheet = ss.insertSheet('_temp_init_' + Date.now());

  let pSheet = ss.getSheetByName(SHEET_PLAYERS);
  if (pSheet) ss.deleteSheet(pSheet);
  pSheet = ss.insertSheet(SHEET_PLAYERS);

  const playerHeaders = [
    'Ник игрока',          // A (0)
    'Альянс',              // B (1)
    'ID игрока',           // C (2)
    'Роль',                // D (3) - Владелец / Офицер / Боец
    'Личный Пароль',       // E (4)
    'Статус',              // F (5)
    'Вместимость сбора',   // G (6)
    'Размер марша',        // H (7)
    'Уровень печи',        // I (8)
    'Тир войск',           // J (9)
    'Количество маршей',   // K (10)
    'Посещаемость (%)',    // L (11)
    'ТОП Снаряжение',      // M (12)
    'Сообщение игроку',    // N (13)
    'Обновлено',           // O (14)
    'Данные_Героев'        // P (15)
  ];

  pSheet.getRange(1, 1, 1, playerHeaders.length).setValues([playerHeaders]);
  pSheet.getRange(1, 1, 1, playerHeaders.length)
    .setFontWeight('bold')
    .setBackground('#0f172a')
    .setFontColor('#38bdf8');
  pSheet.setFrozenRows(1);

  const usedPasses = new Set();
  const sampleRows = [
    ['Виталий', 'Основа', '10001', 'Владелец', generateUniquePassCode('OWN', usedPasses), 'Активен', 1500000, 185000, '30 (Крист)', 'T10 (Крист)', 6, 100, 'Не настроено', '', nowMsk(), '{}'],
    ['Олег', 'Основа', '10002', 'Офицер', generateUniquePassCode('OFF', usedPasses), 'Активен', 1420000, 178000, '30 (Крист)', 'T10', 6, 100, 'Не настроено', '', nowMsk(), '{}'],
    ['Тайпан', 'Основа', '10003', 'Боец', 'FGT-89JYV', 'Активен', 1100000, 145000, '28', 'T9', 5, 100, 'Не настроено', '', nowMsk(), '{}']
  ];
  pSheet.getRange(2, 1, sampleRows.length, playerHeaders.length).setValues(sampleRows);

  initHeroesMatrixSheet(ss, true);

  let lSheet = ss.getSheetByName(SHEET_LOGS);
  if (lSheet) ss.deleteSheet(lSheet);
  lSheet = ss.insertSheet(SHEET_LOGS);

  const logHeaders = ['Дата и время (МСК)', 'Игрок', 'Альянс / Роль', 'Событие', 'Детали', 'Устройство'];
  lSheet.getRange(1, 1, 1, logHeaders.length).setValues([logHeaders]);
  lSheet.getRange(1, 1, 1, logHeaders.length)
    .setFontWeight('bold')
    .setBackground('#7f1d1d')
    .setFontColor('#ffffff');
  lSheet.setFrozenRows(1);

  ss.deleteSheet(tempSheet);

  applySheetValidations();
  applyDuplicatePasswordHighlight();
  rebuildAllHeroesSheet();

  try {
    SpreadsheetApp.getUi().alert('База V7 создана! Роли: Владелец, Офицер, Боец.');
  } catch (e) {}
}

function applySheetValidations() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pSheet = ss.getSheetByName(SHEET_PLAYERS);
  if (!pSheet) return;

  const allianceRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Основа', 'Академия'], true)
    .setAllowInvalid(true)
    .build();
  pSheet.getRange('B2:B500').setDataValidation(allianceRule);

  const roleRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Владелец', 'Офицер', 'Боец'], true)
    .setAllowInvalid(true)
    .build();
  pSheet.getRange('D2:D500').setDataValidation(roleRule);

  const statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Активен', 'Деактивирован', 'Бан'], true)
    .setAllowInvalid(true)
    .build();
  pSheet.getRange('F2:F500').setDataValidation(statusRule);
}

function applyDuplicatePasswordHighlight() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pSheet = ss.getSheetByName(SHEET_PLAYERS);
  if (!pSheet) return;

  const range = pSheet.getRange('E2:E500');
  const rules = pSheet.getConditionalFormatRules().filter(rule => {
    const ranges = rule.getRanges();
    return !(ranges.length === 1 && ranges[0].getA1Notation() === 'E2:E500');
  });

  const duplicateRule = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied('=AND(E2<>""; COUNTIF($E$2:$E$500; E2)>1)')
    .setBackground('#7f1d1d')
    .setFontColor('#fecaca')
    .setBold(true)
    .setRanges([range])
    .build();

  rules.push(duplicateRule);
  pSheet.setConditionalFormatRules(rules);
}

function generateMissingPasswordsInSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pSheet = ss.getSheetByName(SHEET_PLAYERS);
  if (!pSheet) return setupCleanHarmonyServer();

  const data = pSheet.getDataRange().getValues();
  const usedPasses = new Set();
  for (let i = 1; i < data.length; i++) {
    const p = String(data[i][4] || '').trim();
    if (p) usedPasses.add(p);
  }

  let createdCount = 0;
  for (let i = 1; i < data.length; i++) {
    const nick = String(data[i][0] || '').trim();
    const playerId = String(data[i][2] || '').trim();
    if (!nick && !playerId) continue;

    const alliance = String(data[i][1] || '').trim();
    const role = normalizeRole(data[i][3]);
    const currentPass = String(data[i][4] || '').trim();
    const currentStatus = String(data[i][5] || '').trim();

    if (!alliance) pSheet.getRange(i + 1, 2).setValue('Основа');
    pSheet.getRange(i + 1, 4).setValue(role);

    if (!currentPass) {
      const pfx = role === 'Владелец' ? 'OWN' : (role === 'Офицер' ? 'OFF' : 'FGT');
      pSheet.getRange(i + 1, 5).setValue(generateUniquePassCode(pfx, usedPasses));
      createdCount++;
    }
    if (!currentStatus) {
      pSheet.getRange(i + 1, 6).setValue('Активен');
    }
  }

  applySheetValidations();
  applyDuplicatePasswordHighlight();
  try {
    SpreadsheetApp.getUi().alert(`Готово! Сгенерировано новых паролей: ${createdCount}`);
  } catch (e) {}
}

function getHeroesMatrixHeaders() {
  const headers = [
    'Ник игрока', 'Альянс', 'ID игрока', 'Обновлено',
    '🛡️ ТОП Пехота (Очки / Перч / Пояс / Сапоги)',
    '⚔️ ТОП Копейщики (Очки / Перч / Пояс / Сапоги)',
    '🏹 ТОП Стрелки (Очки / Перч / Пояс / Сапоги)'
  ];

  for (let i = 0; i < ALL_HEROES_LIST.length; i++) {
    const h = ALL_HEROES_LIST[i];
    const title = `${h.name} (G${h.gen})`;
    headers.push(
      `${title} - Ур`,
      `${title} - Звёзды`,
      `${title} - Лычки`,
      `${title} - Осв (В/С/Н)`,
      `${title} - Эксп (В/С/Н)`,
      `${title} - Пушка`
    );
  }
  return headers;
}

function initHeroesMatrixSheet(ss, forceRecreate = false) {
  let hSheet = ss.getSheetByName(SHEET_HEROES);
  if (hSheet && forceRecreate) {
    ss.deleteSheet(hSheet);
    hSheet = null;
  }
  const headers = getHeroesMatrixHeaders();

  if (!hSheet) {
    hSheet = ss.insertSheet(SHEET_HEROES);
    const currentMaxCols = hSheet.getMaxColumns();
    if (currentMaxCols < headers.length) {
      hSheet.insertColumnsAfter(currentMaxCols, headers.length - currentMaxCols);
    }
    hSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    hSheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#1e293b')
      .setFontColor('#fbbf24');
    hSheet.setFrozenRows(1);
    hSheet.setFrozenColumns(3);
  } else {
    const currentMaxCols = hSheet.getMaxColumns();
    if (currentMaxCols < headers.length) {
      hSheet.insertColumnsAfter(currentMaxCols, headers.length - currentMaxCols);
    }
  }
  return hSheet;
}

function formatSingleClassTopEq(eqObj) {
  if (!eqObj || (!eqObj.gLvl && !eqObj.glLvl && !eqObj.bLvl && !eqObj.btLvl)) return '—';
  return `Очки:${eqObj.gLvl || '-'}(${eqObj.gTier || '-'}) | Перч:${eqObj.glLvl || '-'}(${eqObj.glTier || '-'}) | Пояс:${eqObj.bLvl || '-'}(${eqObj.bTier || '-'}) | Сап:${eqObj.btLvl || '-'}(${eqObj.btTier || '-'})`;
}

function formatAllTopEquipmentSummary(topEq) {
  if (!topEq || typeof topEq !== 'object') return 'Не настроено';
  const inf = formatSingleClassTopEq(topEq.infantry);
  const lan = formatSingleClassTopEq(topEq.lancers);
  const mrk = formatSingleClassTopEq(topEq.marksmen);
  if (inf === '—' && lan === '—' && mrk === '—') return 'Не настроено';
  return `Пех:[${inf}] | Коп:[${lan}] | Стр:[${mrk}]`;
}

function buildPlayerHeroesMatrixRow(nick, alliance, playerId, updatedAt, heroesData, topEq) {
  const safeHeroes = heroesData || {};
  const safeTopEq = topEq || safeHeroes._topEquipment || {};

  const row = [
    nick,
    alliance || 'Основа',
    playerId || '',
    updatedAt || nowMsk(),
    formatSingleClassTopEq(safeTopEq.infantry),
    formatSingleClassTopEq(safeTopEq.lancers),
    formatSingleClassTopEq(safeTopEq.marksmen)
  ];

  for (let i = 0; i < ALL_HEROES_LIST.length; i++) {
    const hKey = ALL_HEROES_LIST[i].key;
    const d = safeHeroes[hKey];
    if (d && d.configured) {
      const sTop = d.sTop !== undefined ? d.sTop : (d.s1 || 5);
      const sMid = d.sMid !== undefined ? d.sMid : (d.s2 || 5);
      const sBot = d.sBot !== undefined ? d.sBot : (d.s3 || 5);

      const eTop = d.eTop !== undefined ? d.eTop : (d.e1 || 5);
      const eMidRaw = d.eMid !== undefined ? d.eMid : 5;
      const eMidLabel = (eMidRaw === 'Нет' || eMidRaw === 0 || eMidRaw === '0') ? 'Нет' : eMidRaw;
      const eBot = d.eBot !== undefined ? d.eBot : (d.e2 || 5);

      const cannonText = d.cannon ? `Да (${d.cannonLvl || '1'})` : 'Нет';

      row.push(
        Number(d.level) || 70,
        Number(d.starsFull !== undefined ? d.starsFull : 5),
        Number(d.starsBars) || 0,
        `${sTop}/${sMid}/${sBot}`,
        `${eTop}/${eMidLabel}/${eBot}`,
        cannonText
      );
    } else {
      row.push('', '', '', '', '', '');
    }
  }

  return row;
}

function syncPlayerToHeroesMatrix(ss, nick, alliance, playerId, updatedAt, heroesData, topEq) {
  const hSheet = initHeroesMatrixSheet(ss, false);
  const matrixRow = buildPlayerHeroesMatrixRow(nick, alliance, playerId, updatedAt, heroesData, topEq);

  const lastRow = hSheet.getLastRow();
  let targetRowIdx = -1;

  if (lastRow >= 2) {
    const metaCols = hSheet.getRange(2, 1, lastRow - 1, 3).getValues();
    for (let i = 0; i < metaCols.length; i++) {
      const rNick = String(metaCols[i][0] || '').trim().toLowerCase();
      const rId = String(metaCols[i][2] || '').trim();
      if ((playerId && rId === playerId) || (!playerId && rNick === nick.toLowerCase())) {
        targetRowIdx = i + 2;
        break;
      }
    }
  }

  if (targetRowIdx === -1) targetRowIdx = lastRow + 1;
  hSheet.getRange(targetRowIdx, 1, 1, matrixRow.length).setValues([matrixRow]);
}

function rebuildAllHeroesSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pSheet = ss.getSheetByName(SHEET_PLAYERS);
  if (!pSheet) return;

  const hSheet = initHeroesMatrixSheet(ss, true);
  const pRows = pSheet.getDataRange().getValues();
  const matrixRows = [];

  for (let i = 1; i < pRows.length; i++) {
    const r = pRows[i];
    const nick = String(r[0] || '').trim();
    const playerId = String(r[2] || '').trim();
    if (!nick && !playerId) continue;

    let heroesData = {};
    try {
      if (r[15]) heroesData = JSON.parse(r[15]);
    } catch (e) {}

    const topEq = heroesData._topEquipment || {};
    matrixRows.push(
      buildPlayerHeroesMatrixRow(
        nick,
        String(r[1] || 'Основа'),
        playerId,
        String(r[14] || ''),
        heroesData,
        topEq
      )
    );
  }

  if (matrixRows.length > 0) {
    hSheet.getRange(2, 1, matrixRows.length, matrixRows[0].length).setValues(matrixRows);
  }
}

function writeLog(nick, playerId, alliance, role, action, details, ua) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const lSheet = ss.getSheetByName(SHEET_LOGS);
  if (!lSheet) return;
  const actorLabel = playerId ? `${nick} [ID:${playerId}]` : nick;
  const roleLabel = `${alliance || 'Основа'} • ${role}`;
  lSheet.appendRow([nowMsk(), actorLabel, roleLabel, action, details, String(ua || '').slice(0, 140)]);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const action = body.action || '';
    const passcode = String(body.passcode || '').trim();
    const page = body.page || 'index.html';
    const ua = body.userAgent || '';

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const pSheet = ss.getSheetByName(SHEET_PLAYERS);
    if (!pSheet) {
      return respond({ ok: false, error: 'База не инициализирована.' });
    }

    const rows = pSheet.getDataRange().getValues();
    const headers = rows[0].map(h => String(h || '').toLowerCase().trim());
    const passColIdx = headers.findIndex(h => h.includes('пароль'));
    const actualPassCol = passColIdx !== -1 ? passColIdx : 4;

    let userRowIdx = -1;
    let userRow = null;

    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][actualPassCol] || '').trim() === passcode && passcode !== '') {
        userRowIdx = i + 1;
        userRow = rows[i];
        break;
      }
    }

    if (!userRow) {
      writeLog('НЕИЗВЕСТНЫЙ', '', '—', '—', '❌ Неверный пароль', `Код: "${passcode}" (${page})`, ua);
      return respond({ ok: false, error: 'Неверный индивидуальный код доступа!' });
    }

    const nick = String(userRow[0] || '').trim();
    const userAlliance = String(userRow[1] || 'Основа').trim();
    const playerId = String(userRow[2] || '').trim();
    const role = normalizeRole(userRow[3]);
    const status = String(userRow[5] || 'Активен').trim();
    const statusLow = status.toLowerCase();

    const isOwner = (role === 'Владелец');
    const isOfficer = (role === 'Офицер' || isOwner);

    if (statusLow.includes('бан') || statusLow.includes('блок') || statusLow.includes('деактив')) {
      writeLog(nick, playerId, userAlliance, role, '🚫 Вход отклонён', `Статус: ${status} (${page})`, ua);
      return respond({ ok: false, error: 'Ваш аккаунт деактивирован руководством альянса.' });
    }

    // А. ВХОД И СИНХРОНИЗАЦИЯ
    if (action === 'login' || action === 'sync') {
      if (action === 'login') {
        writeLog(nick, playerId, userAlliance, role, '✅ Вход на портал', `Успешный вход (${page})`, ua);
      } else if (body.logPage) {
        writeLog(nick, playerId, userAlliance, role, '👁️ Переход', `Открыл: ${page}`, ua);
      }

      const myCard = rowToCard(userRow, false);
      const latestAnnouncement = getLatestAnnouncementForUser(ss, userAlliance);
      const detectedGen = detectServerGenFromRows_(rows);
      const aiRemaining = getAiRemainingForUser_({ nick, playerId, isOwner, isOfficer });

      if (!isOfficer) {
        return respond({
          ok: true,
          user: { nick, playerId, alliance: userAlliance, role, isOwner: false, isOfficer: false },
          myCard,
          announcement: latestAnnouncement,
          detectedGen,
          aiRemaining
        });
      }

      const allPlayers = rows
        .slice(1)
        .filter(r => r[0] || r[2])
        .map(r => rowToCard(r, false))
        .filter(p => isOwner || (p.alliance || 'Основа') === userAlliance);

      const lSheet = ss.getSheetByName(SHEET_LOGS);
      const logRows = lSheet && lSheet.getLastRow() > 1
        ? lSheet.getDataRange().getValues().slice(1).reverse().slice(0, 5000)
        : [];
      const logs = logRows
        .map(lr => ({
          time: String(lr[0]),
          nick: String(lr[1]),
          rank: String(lr[2]),
          event: String(lr[3]),
          details: String(lr[4]),
          ua: String(lr[5])
        }))
        .filter(l => isOwner || l.rank.startsWith(userAlliance) || l.nick === 'НЕИЗВЕСТНЫЙ');

      return respond({
        ok: true,
        user: { nick, playerId, alliance: userAlliance, role, isOwner, isOfficer: true },
        myCard,
        announcement: latestAnnouncement,
        detectedGen,
        aiRemaining,
        allPlayers,
        logs
      });
    }

    // А2. ОТМЕТКА О ПРОЧТЕНИИ СООБЩЕНИЯ
    if (action === 'ack_message') {
      writeLog(nick, playerId, userAlliance, role, '📩 Прочитано сообщение', String(body.details || 'Ознакомлен'), ua);
      return respond({ ok: true });
    }

    // А2.1. ИИ-СОВЕТНИК ПО «БЕЛОЙ МГЛЕ»
    if (action === 'ai_chat') {
      return handleAiChat_(body, { nick, playerId, alliance: userAlliance, role, isOwner, isOfficer }, rows, userRow);
    }

    // А3. ЗАГРУЗКА И СОХРАНЕНИЕ ОБЩИХ НАСТРОЕК ИВЕНТОВ (КАРТУ СВОЕГО АЛЬЯНСА ВИДЯТ И БОЙЦЫ)
    if (action === 'get_event_config') {
      const key = String(body.configKey || '').trim();
      const isOwnWorldMap = (key === 'worldmap_' + userAlliance);
      if (!isOfficer && !isOwnWorldMap) {
        return respond({ ok: false, error: 'Только для офицеров' });
      }
      const cSheet = getEventConfigsSheet(ss);
      const cRows = cSheet.getDataRange().getValues();
      for (let i = 1; i < cRows.length; i++) {
        if (String(cRows[i][0] || '').trim() === key) {
          let parsed = null;
          try { parsed = JSON.parse(cRows[i][3] || 'null'); } catch (e) {}
          return respond({ ok: true, config: parsed, updatedAt: String(cRows[i][1] || ''), author: String(cRows[i][2] || '') });
        }
      }
      return respond({ ok: true, config: null });
    }

    if (action === 'save_event_config') {
      if (!isOfficer) return respond({ ok: false, error: 'Только для офицеров' });
      const key = String(body.configKey || '').trim();
      if (!key) return respond({ ok: false, error: 'Не указан ключ настроек' });
      const cSheet = getEventConfigsSheet(ss);
      const cRows = cSheet.getDataRange().getValues();
      const jsonStr = JSON.stringify(body.config || {});
      const ts = nowMsk();
      const authorLabel = `${nick} (${role})`;

      for (let i = 1; i < cRows.length; i++) {
        if (String(cRows[i][0] || '').trim() === key) {
          cSheet.getRange(i + 1, 2, 1, 3).setValues([[ts, authorLabel, jsonStr]]);
          return respond({ ok: true, updatedAt: ts, author: authorLabel });
        }
      }
      cSheet.appendRow([key, ts, authorLabel, jsonStr]);
      return respond({ ok: true, updatedAt: ts, author: authorLabel });
    }

    // Б. СОХРАНЕНИЕ КАРТОЧКИ БОЙЦА (В ТОМ ЧИСЛЕ В ФОНОВОМ АВТОРЕЖИМЕ)
    if (action === 'save_card') {
      const targetId = String(body.targetId || '').trim();
      const targetNick = String(body.targetNick || '').trim();
      let targetIdx = userRowIdx;
      let oldR = userRow;
      let isEditingOther = false;

      if (isOfficer && (targetId || targetNick)) {
        for (let i = 1; i < rows.length; i++) {
          const rNick = String(rows[i][0] || '').trim().toLowerCase();
          const rId = String(rows[i][2] || '').trim();
          if ((targetId && rId === targetId) || (!targetId && targetNick && rNick === targetNick.toLowerCase())) {
            const targetAll = String(rows[i][1] || 'Основа').trim();
            if (!isOwner && targetAll !== userAlliance) {
              return respond({ ok: false, error: 'Офицер может редактировать только игроков своего альянса!' });
            }
            targetIdx = i + 1;
            oldR = rows[i];
            isEditingOther = true;
            break;
          }
        }
      }

      const isTargetSelf = (targetIdx === userRowIdx);
      const oldRole = normalizeRole(oldR[3]);
      const oldStatus = String(oldR[5] || 'Активен').trim();

      if (!isOwner && !isTargetSelf && oldRole === 'Владелец') {
        writeLog(nick, playerId, userAlliance, role, '🛡️ Блок редактирования', `Попытка изменить карточку Владельца (${oldR[0]})`, ua);
        return respond({ ok: false, error: 'Редактировать карточку Владельца может только сам Владелец!' });
      }

      const c = body.card || {};
      const updatedTime = nowMsk();
      const newNick = String(c.nick || oldR[0]).trim();
      // Неизменный ID игрока защищён от редактирования через портал для всех ролей
      const newPlayerId = String(oldR[2] || '').trim();

      const newAlliance = (isOwner && c.alliance) ? String(c.alliance).trim() : String(oldR[1] || 'Основа').trim();
      const newRole = (isOwner && !isTargetSelf && c.role) ? normalizeRole(c.role) : oldRole;
      const canChangeStatus = isOfficer && !isTargetSelf && oldRole !== 'Владелец';
      const newStatus = (canChangeStatus && c.status) ? String(c.status).trim() : oldStatus;

      let heroesData = c.heroesData || {};
      const topEq = c.topEquipmentData || heroesData._topEquipment || {};
      heroesData._topEquipment = topEq;
      heroesData._alliance = newAlliance;

      const topEqSummary = formatAllTopEquipmentSummary(topEq);
      const messageToPlayer = (isOfficer && c.officerMessage !== undefined) ? String(c.officerMessage) : String(oldR[13] || '');
      const heroesJson = JSON.stringify(heroesData);

      const updatedRow = [
        newNick,                                                      // A: Ник
        newAlliance,                                                  // B: Альянс
        newPlayerId,                                                  // C: Неизменный ID игрока
        newRole,                                                      // D: Роль (Владелец/Офицер/Боец)
        oldR[4],                                                      // E: Личный Пароль
        newStatus,                                                    // F: Статус
        Number(c.rallyCap) || 0,                                      // G: Вместимость сбора
        Number(c.marchCap) || 0,                                      // H: Размер марша
        String(c.furnaceLevel || ''),                                 // I: Уровень печи
        String(c.troopTier || ''),                                    // J: Тир войск
        Number(c.marchesCount) || 5,                                  // K: Количество маршей
        c.attendance !== undefined ? Number(c.attendance) : Number(oldR[11] || 100), // L: Посещаемость
        topEqSummary,                                                 // M: ТОП Снаряжение
        messageToPlayer,                                              // N: Сообщение игроку
        updatedTime,                                                  // O: Обновлено
        heroesJson                                                    // P: Данные_Героев
      ];

      pSheet.getRange(targetIdx, 1, 1, updatedRow.length).setValues([updatedRow]);
      syncPlayerToHeroesMatrix(ss, newNick, newAlliance, newPlayerId, updatedTime, heroesData, topEq);

      if (newStatus !== oldStatus) {
        const stEvent = oldRole === 'Офицер' ? '⚠️ Статус ОФИЦЕРА (карточка)' : '🔒 Статус игрока (карточка)';
        writeLog(nick, playerId, userAlliance, role, stEvent, `${newNick} [${oldRole}, ${newAlliance}]: ${oldStatus} -> ${newStatus}`, ua);
      }

      if (!body.silentAutoSave) {
        writeLog(
          nick,
          playerId,
          userAlliance,
          role,
          `✏️ Сохранение карточки (${newNick})`,
          `Альянс: ${newAlliance} | Печь: ${updatedRow[8]} | Тир: ${updatedRow[9]} | Сбор: ${updatedRow[6]}`,
          ua
        );
      }

      return respond({
        ok: true,
        updatedAt: updatedTime,
        card: rowToCard(updatedRow, false)
      });
    }

    // В. ОФИЦЕРСКИЕ ОПЕРАЦИИ
    if (['add_member', 'toggle_status', 'deactivate_member', 'send_message', 'delete_member', 'regen_pass'].includes(action)) {
      if (!isOfficer) {
        return respond({ ok: false, error: 'Доступно только Владельцу и Офицерам!' });
      }

      const usedPasses = new Set(rows.slice(1).map(r => String(r[4] || '').trim()).filter(Boolean));

      if (action === 'add_member') {
        const mNick = String(body.memberNick || '').trim();
        const mId = String(body.memberId || '').trim();
        const mAlliance = isOwner ? String(body.memberAlliance || userAlliance || 'Основа').trim() : userAlliance;
        const requestedRole = normalizeRole(body.memberRole || 'Боец');
        const mRole = (!isOwner && requestedRole === 'Владелец') ? 'Офицер' : requestedRole;

        if (!mNick) return respond({ ok: false, error: 'Укажите ник игрока' });

        const pfx = mRole === 'Владелец' ? 'OWN' : (mRole === 'Офицер' ? 'OFF' : 'FGT');
        const newPass = generateUniquePassCode(pfx, usedPasses);
        const createdTime = nowMsk();
        const newRow = [
          mNick, mAlliance, mId, mRole, newPass, 'Активен',
          0, 0, '', '', 5, 100, 'Не настроено', '', createdTime, '{}'
        ];
        pSheet.appendRow(newRow);
        syncPlayerToHeroesMatrix(ss, mNick, mAlliance, mId, createdTime, {}, {});
        writeLog(nick, playerId, userAlliance, role, '➕ Добавлен боец', `Ник: ${mNick}, Альянс: ${mAlliance}, Роль: ${mRole}`, ua);
        return respond({ ok: true, player: rowToCard(newRow, false), generatedPass: newPass });
      }

      // Массовая рассылка объявления всем или выбранному альянсу
      if (action === 'send_message' && body.massTarget) {
        const requestedTarget = String(body.massTarget).trim();
        const finalTarget = isOwner ? requestedTarget : userAlliance;
        const msgText = String(body.message || '').trim();
        if (!msgText) return respond({ ok: false, error: 'Введите текст объявления' });

        const aSheet = getAnnouncementsSheet(ss);
        const msgId = 'ANN-' + Date.now();
        const authorLabel = `${nick} (${role})`;
        const sentTime = nowMsk();
        aSheet.appendRow([msgId, finalTarget, authorLabel, sentTime, msgText]);

        writeLog(nick, playerId, userAlliance, role, '📢 Общая рассылка', `Кому: ${finalTarget} | Текст: ${msgText.slice(0, 80)}`, ua);
        return respond({
          ok: true,
          announcement: { id: msgId, target: finalTarget, author: authorLabel, time: sentTime, text: msgText }
        });
      }

      const targetId = String(body.targetId || '').trim();
      const targetNick = String(body.targetNick || '').trim().toLowerCase();

      for (let i = 1; i < rows.length; i++) {
        const rNick = String(rows[i][0] || '').trim();
        const rAlliance = String(rows[i][1] || 'Основа').trim();
        const rId = String(rows[i][2] || '').trim();

        if ((targetId && rId === targetId) || (!targetId && targetNick && rNick.toLowerCase() === targetNick)) {
          if (!isOwner && rAlliance !== userAlliance) {
            return respond({ ok: false, error: 'Вы можете управлять только участниками своего альянса (' + userAlliance + ')!' });
          }

          const rowNum = i + 1;
          const targetRole = normalizeRole(rows[i][3]);
          const isTargetSelf = (rowNum === userRowIdx);

          if (action === 'deactivate_member' || action === 'toggle_status') {
            if (targetRole === 'Владелец') {
              writeLog(nick, playerId, userAlliance, role, '🛡️ Блок деактивации', `Попытка изменить статус Владельца (${rNick})`, ua);
              return respond({ ok: false, error: 'Владельца альянса невозможно деактивировать!' });
            }
            if (isTargetSelf) {
              return respond({ ok: false, error: 'Нельзя изменить статус собственного аккаунта!' });
            }
            
            const currentSt = String(rows[i][5] || 'Активен').trim();
            const nextStatus = body.newStatus
              ? String(body.newStatus).trim()
              : (currentSt === 'Активен' ? 'Деактивирован' : 'Активен');
            pSheet.getRange(rowNum, 6).setValue(nextStatus);
            const logEvent = targetRole === 'Офицер' ? '⚠️ Статус ОФИЦЕРА' : '🔒 Статус игрока';
            writeLog(nick, playerId, userAlliance, role, logEvent, `${rNick} [${targetRole}, ${rAlliance}]: ${currentSt} -> ${nextStatus}`, ua);
            return respond({ ok: true, status: nextStatus });
          }

          if (action === 'send_message') {
            const msgText = String(body.message || '').trim();
            const stampedMsg = msgText ? `[От ${nick} • ${nowMsk()}]: ${msgText}` : '';
            pSheet.getRange(rowNum, 14).setValue(stampedMsg);
            writeLog(nick, playerId, userAlliance, role, '✉️ Сообщение бойцу', `Для ${rNick}: ${msgText || '(очищено)'}`, ua);
            return respond({ ok: true, officerMessage: stampedMsg });
          }

          if (action === 'delete_member') {
            if (!isOwner) return respond({ ok: false, error: 'Удалять карточки может только Владелец!' });
            if (targetRole === 'Владелец' || isTargetSelf) {
              return respond({ ok: false, error: 'Невозможно удалить карточку Владельца или собственный аккаунт!' });
            }
            pSheet.deleteRow(rowNum);
            writeLog(nick, playerId, userAlliance, role, '🗑️ Удалён игрок', `Удалён: ${rNick} [ID:${rId}]`, ua);
            return respond({ ok: true });
          }

          if (action === 'regen_pass') {
            if (!isOwner && targetRole === 'Владелец') {
              writeLog(nick, playerId, userAlliance, role, '🛡️ Блок сброса пароля', `Попытка сбросить пароль Владельца (${rNick})`, ua);
              return respond({ ok: false, error: 'Сбрасывать пароль Владельца может только сам Владелец!' });
            }
            const pfx = targetRole === 'Владелец' ? 'OWN' : (targetRole === 'Офицер' ? 'OFF' : 'FGT');
            const nextPass = generateUniquePassCode(pfx, usedPasses);
            pSheet.getRange(rowNum, 5).setValue(nextPass);
            const passLogEvent = targetRole === 'Офицер' ? '⚠️ Сброс пароля ОФИЦЕРА' : '🔑 Сброс пароля';
            writeLog(nick, playerId, userAlliance, role, passLogEvent, `Новый код для ${rNick} [${targetRole}, ${rAlliance}]`, ua);
            return respond({ ok: true, newPass: nextPass });
          }
        }
      }

      return respond({ ok: false, error: 'Игрок не найден в базе' });
    }

    return respond({ ok: false, error: 'Неизвестный запрос: ' + action });
  } catch (err) {
    return respond({ ok: false, error: err.message });
  }
}

function rowToCard(r, includeSecret = false) {
  let heroesData = {};
  try {
    if (r[15]) heroesData = JSON.parse(r[15]);
  } catch (e) {}

  const topEq = heroesData._topEquipment || { infantry: null, lancers: null, marksmen: null };
  const roleNormalized = normalizeRole(r[3]);

  const obj = {
    nick: String(r[0] || ''),
    alliance: String(r[1] || heroesData._alliance || 'Основа'),
    playerId: String(r[2] || ''),
    role: roleNormalized,
    rank: roleNormalized,
    status: String(r[5] || 'Активен'),
    rallyCap: Number(r[6]) || 0,
    marchCap: Number(r[7]) || 0,
    furnaceLevel: String(r[8] || ''),
    troopTier: String(r[9] || ''),
    marchesCount: Number(r[10]) || 5,
    attendance: Number(r[11] !== undefined && r[11] !== '' ? r[11] : 100),
    topEquipmentSummary: String(r[12] || 'Не настроено'),
    officerMessage: String(r[13] || ''),
    updatedAt: String(r[14] || ''),
    heroesData: heroesData,
    topEquipmentData: topEq
  };

  if (includeSecret) {
    obj.passcode = String(r[4] || '');
  }
  return obj;
}

function respond(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
// ==================== ИИ-СОВЕТНИК ПО «БЕЛОЙ МГЛЕ» (GEMINI + АВТОПОКОЛЕНИЕ + ПРОФИЛЬ) ====================
function detectServerGenFromRows_(rows) {
  // Поставь 2, если нужна защита от случайного мисклика одного игрока при заполнении анкеты
  const MIN_PLAYERS_FOR_NEW_GEN = 1;

  const heroGenByKey = {};
  for (let i = 0; i < ALL_HEROES_LIST.length; i++) {
    heroGenByKey[ALL_HEROES_LIST[i].key] = ALL_HEROES_LIST[i].gen;
  }

  const genPlayerCounts = {};
  const safeRows = Array.isArray(rows) ? rows : [];

  for (let i = 1; i < safeRows.length; i++) {
    const r = safeRows[i];
    if (!r || (!r[0] && !r[2])) continue;

    const statusLow = String(r[5] || 'Активен').toLowerCase();
    if (statusLow.includes('бан') || statusLow.includes('блок') || statusLow.includes('деактив')) {
      continue;
    }

    const rawJson = r[15];
    if (!rawJson) continue;

    let heroesObj = null;
    try {
      heroesObj = JSON.parse(rawJson);
    } catch (e) {
      continue;
    }
    if (!heroesObj || typeof heroesObj !== 'object') continue;

    const playerGens = new Set();
    const keys = Object.keys(heroesObj);
    for (let k = 0; k < keys.length; k++) {
      const hKey = keys[k];
      const gen = heroGenByKey[hKey];
      const d = heroesObj[hKey];
      if (gen && d && d.configured) {
        playerGens.add(gen);
      }
    }

    playerGens.forEach(function (g) {
      genPlayerCounts[g] = (genPlayerCounts[g] || 0) + 1;
    });
  }

  // Шагаем по поколениям строго подряд (1 -> 2 -> 3 ...), чтобы случайный клик на G15 не сломал определение
  let detectedGen = 1;
  for (let g = 2; g <= 17; g++) {
    if ((genPlayerCounts[g] || 0) >= MIN_PLAYERS_FOR_NEW_GEN) {
      detectedGen = g;
    } else {
      break;
    }
  }

  return detectedGen;
}

function buildPlayerAiContext_(userRow, serverGen) {
  if (!userRow) return '';

  let heroesData = {};
  try {
    if (userRow[15]) heroesData = JSON.parse(userRow[15]);
  } catch (e) {}

  const configuredHeroes = [];
  for (let i = 0; i < ALL_HEROES_LIST.length; i++) {
    const h = ALL_HEROES_LIST[i];
    if (h.gen > serverGen) continue;
    const d = heroesData[h.key];
    if (!d || !d.configured) continue;

    const lvl = Number(d.level) || 70;
    const stars = Number(d.starsFull !== undefined ? d.starsFull : 5);
    const bars = Number(d.starsBars) || 0;
    const eTop = d.eTop !== undefined ? d.eTop : (d.e1 || 5);
    const eMidRaw = d.eMid !== undefined ? d.eMid : 5;
    const eMid = (eMidRaw === 'Нет' || eMidRaw === 0 || eMidRaw === '0') ? 'Нет' : eMidRaw;
    const eBot = d.eBot !== undefined ? d.eBot : (d.e2 || 5);
    const cannonText = d.cannon ? (', Пушка ' + (d.cannonLvl || '1')) : '';

    configuredHeroes.push({
      gen: h.gen,
      stars: stars,
      bars: bars,
      lvl: lvl,
      text: h.name + ' (G' + h.gen + '): Ур.' + lvl + ', ' + stars + '★' + (bars > 0 ? '+' + bars : '') + ', Эксп ' + eTop + '/' + eMid + '/' + eBot + cannonText
    });
  }

  configuredHeroes.sort(function (a, b) {
    if (b.gen !== a.gen) return b.gen - a.gen;
    if (b.stars !== a.stars) return b.stars - a.stars;
    if (b.bars !== a.bars) return b.bars - a.bars;
    return b.lvl - a.lvl;
  });

  const govData = (heroesData && heroesData._governor) || {};
  const govSlots = [
    { key: 'jacket', label: 'Куртка (Пех)' },
    { key: 'shorts', label: 'Шорты (Пех)' },
    { key: 'ring',   label: 'Кольцо (Стр)' },
    { key: 'key',    label: 'Ключ (Стр)' },
    { key: 'hat',    label: 'Шапка (Коп)' },
    { key: 'watch',  label: 'Часы (Коп)' }
  ];
  const govParts = [];
  for (let g = 0; g < govSlots.length; g++) {
    const s = govSlots[g];
    const gd = govData[s.key];
    if (!gd) continue;
    const tier = String(gd.tier || '').trim();
    const cTop = Number(gd.cTop) || 0;
    const cLeft = Number(gd.cLeft) || 0;
    const cRight = Number(gd.cRight) || 0;
    if (tier || cTop || cLeft || cRight) {
      govParts.push(s.label + ': ' + (tier || 'не открыто') + ' [Тал: ' + cTop + '/' + cLeft + '/' + cRight + ']');
    }
  }

  const lines = [
    '',
    'ПРОФИЛЬ ТЕКУЩЕГО ИГРОКА (используй, если игрок спрашивает про свой отряд, героев или прокачку):',
    '• Игрок: ' + String(userRow[0] || 'Боец') + ' (' + String(userRow[1] || 'Основа') + ')',
    '• Печь: ' + (userRow[8] || 'не указана') + ' | Тир войск: ' + (userRow[9] || 'не указан') + ' | Сбор: ' + (Number(userRow[6]) || 0) + ' | Марш: ' + (Number(userRow[7]) || 0) + ' | Маршей: ' + (Number(userRow[10]) || 5),
    '• ТОП Снаряжение: ' + String(userRow[12] || 'Не настроено'),
    '• Губернатор (снаряжение и талисманы): ' + (govParts.length ? govParts.join('; ') : 'Не настроено')
  ];

  if (configuredHeroes.length > 0) {
    lines.push('• Отмеченные герои игрока:');
    for (let i = 0; i < configuredHeroes.length; i++) {
      lines.push('  - ' + configuredHeroes[i].text);
    }
  } else {
    lines.push('• Герои в карточке игрока пока не заполнены.');
  }

  return lines.join('\n');
}

function buildAllianceRosterAiContext_(rows, user, serverGen, question) {
  if (!user || (!user.isOfficer && !user.isOwner) || !Array.isArray(rows) || rows.length < 2) {
    return '';
  }

  const isOwner = !!user.isOwner;
  const userAlliance = String(user.alliance || 'Основа').trim();
  const normQ = normalizeKbText_(question);
  const players = [];
  const mentionedRows = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const nick = String(r[0] || '').trim();
    if (!nick) continue;

    const alliance = String(r[1] || 'Основа').trim();
    if (!isOwner && alliance !== userAlliance) continue;

    const statusLow = String(r[5] || 'Активен').toLowerCase();
    if (statusLow.includes('бан') || statusLow.includes('блок') || statusLow.includes('деактив')) continue;

    const rallyCap = Number(r[6]) || 0;
    const marchCap = Number(r[7]) || 0;
    const furnace = String(r[8] || '—').trim();
    const tier = String(r[9] || '—').trim();
    const marchesCount = Number(r[10]) || 5;
    const updatedAt = String(r[14] || 'не обн.').trim().slice(0, 10);

    let heroesData = {};
    try {
      if (r[15]) heroesData = JSON.parse(r[15]);
    } catch (e) {}

    // Собираем топ-5 сильнейших героев игрока + ключевых филлеров
    const heroItems = [];
    const joinerKeys = { 'джесси': 1, 'джассер': 1, 'со_юн': 1, 'патрик': 1, 'сергей': 1, 'рейна': 1 };

    for (let hIdx = 0; hIdx < ALL_HEROES_LIST.length; hIdx++) {
      const h = ALL_HEROES_LIST[hIdx];
      if (h.gen > serverGen) continue;
      const d = heroesData[h.key];
      if (!d || !d.configured) continue;

      const stars = Number(d.starsFull !== undefined ? d.starsFull : 5);
      const bars = Number(d.starsBars) || 0;
      const lvl = Number(d.level) || 70;
      const eTop = d.eTop !== undefined ? d.eTop : (d.e1 || 5);
      const cannon = d.cannon ? (',П' + (d.cannonLvl || '1')) : '';

      heroItems.push({
        key: h.key,
        gen: h.gen,
        stars: stars,
        bars: bars,
        lvl: lvl,
        isJoiner: !!joinerKeys[h.key],
        short: h.name + '(' + stars + '★' + (bars > 0 ? '+' + bars : '') + ',Э' + eTop + cannon + ')'
      });
    }

    heroItems.sort(function (a, b) {
      if (b.gen !== a.gen) return b.gen - a.gen;
      if (b.stars !== a.stars) return b.stars - a.stars;
      if (b.bars !== a.bars) return b.bars - a.bars;
      return b.lvl - a.lvl;
    });

    const picked = heroItems.slice(0, 5);
    const pickedKeys = {};
    for (let p = 0; p < picked.length; p++) pickedKeys[picked[p].key] = true;
    for (let j = 0; j < heroItems.length && picked.length < 8; j++) {
      if (heroItems[j].isJoiner && !pickedKeys[heroItems[j].key]) {
        picked.push(heroItems[j]);
        pickedKeys[heroItems[j].key] = true;
      }
    }

    const heroesStr = picked.length
      ? picked.map(function (x) { return x.short; }).join(', ')
      : 'герои не заполнены';

    players.push({
      nick: nick,
      alliance: alliance,
      role: normalizeRole(r[3]),
      rallyCap: rallyCap,
      marchCap: marchCap,
      furnace: furnace,
      tier: tier,
      marchesCount: marchesCount,
      updatedAt: updatedAt,
      heroesStr: heroesStr,
      rawRow: r
    });

    // Если офицер назвал конкретного игрока в вопросе — запомним для подробного разбора
    const normNick = normalizeKbText_(nick);
    if (normNick.length >= 3 && normQ.indexOf(normNick) !== -1 && mentionedRows.length < 2) {
      mentionedRows.push(r);
    }
  }

  // Сортируем от самого сильного сбора к меньшему (ТОП-рейдеры всегда наверху)
  players.sort(function (a, b) {
    if (b.rallyCap !== a.rallyCap) return b.rallyCap - a.rallyCap;
    return b.marchCap - a.marchCap;
  });

  const scopeLabel = isOwner ? 'Основа + Академия' : userAlliance;
  const lines = [
    '',
    '================================================================',
    'СВОДКА ПО СОСТАВУ АЛЬЯНСА (' + scopeLabel + ', активных: ' + players.length + ') — ДОСТУПНО ОФИЦЕРУ:',
    'Отсортировано по вместимости сбора (от сильнейших лидеров вниз). Формат героя: Имя(Звёзды, Э=1-й навык экспедиции, П=пушка).',
    '================================================================'
  ];

  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    const tag = isOwner ? ('[' + p.alliance + '] ') : '';
    lines.push(
      (i + 1) + '. ' + tag + p.nick + ' | Печь: ' + p.furnace + ' | Тир: ' + p.tier +
      ' | Сбор: ' + p.rallyCap + ' | Марш: ' + p.marchCap + ' (' + p.marchesCount + 'м)' +
      ' | Обн: ' + p.updatedAt + ' | Герои: ' + p.heroesStr
    );
  }

  // Подробные карточки упомянутых в вопросе бойцов (ТОП-шмот, Губернатор, все герои)
  for (let m = 0; m < mentionedRows.length; m++) {
    const detail = buildPlayerAiContext_(mentionedRows[m], serverGen)
      .replace('ПРОФИЛЬ ТЕКУЩЕГО ИГРОКА', 'ПОДРОБНАЯ КАРТОЧКА ЗАПРОШЕННОГО БОЙЦА');
    lines.push(detail);
  }

  return lines.join('\n');
}

function getAiPromptTemplate_() {
  const PROMPT_URL = 'https://raw.githubusercontent.com/rikiruba23-Taypan/Aliance_headquarters/refs/heads/main/ai-prompt.txt';
  const CACHE_KEY = 'ai_system_prompt_tpl_v2';
  const CACHE_TTL_SECONDS = 300; // Кэш шаблона с GitHub на 5 минут

  const fallbackPrompt = [
    'Ты — тактический ИИ-советник альянса «Гармония» по игре «Белая мгла. Выживание» (Whiteout Survival).',
    'Текущее поколение сервера: {{CURRENT_GEN}}-е. Доступные герои: {{ALLOWED_HEROES}}.',
    'Отвечай строго по игре на русском языке, кратко и без символов Markdown (###, **, ---).',
    'В PvP-сборах и гарнизоне держи пехоту 50–60%, на Медведе делай упор в стрелков (10/10/80).'
  ].join('\n');

  const cache = CacheService.getScriptCache();
  const cached = cache.get(CACHE_KEY);
  if (cached) {
    return cached;
  }

  if (PROMPT_URL && PROMPT_URL.indexOf('http') === 0) {
    try {
      const resp = UrlFetchApp.fetch(PROMPT_URL, {
        method: 'get',
        muteHttpExceptions: true
      });
      if (resp.getResponseCode() === 200) {
        const text = String(resp.getContentText() || '').trim();
        if (text.length > 50) {
          cache.put(CACHE_KEY, text, CACHE_TTL_SECONDS);
          return text;
        }
      }
    } catch (err) {
      // При сбое сети откатываемся на резервную инструкцию
    }
  }

  return fallbackPrompt;
}

function getAiLimitPropKey_(user) {
  const today = Utilities.formatDate(new Date(), 'Europe/Moscow', 'yyyy-MM-dd');
  const userKey = (user && user.playerId) ? ('id_' + user.playerId) : ('nick_' + String((user && user.nick) || '').toLowerCase());
  return 'ai_lim_' + today + '_' + userKey;
}

function getAiRemainingForUser_(user) {
  if (user && (user.isOfficer || user.isOwner)) return '∞';
  const DAILY_LIMIT = 10;
  const props = PropertiesService.getScriptProperties();
  const usedCount = Number(props.getProperty(getAiLimitPropKey_(user)) || 0);
  return Math.max(0, DAILY_LIMIT - usedCount);
}

function buildDynamicAiPrompt_(serverGen, userRow, kbContext, preImages, question, rosterContext) {
  let prompt = getAiPromptTemplate_();

  const allowedNames = ALL_HEROES_LIST
    .filter(function (h) { return h.gen <= serverGen; })
    .map(function (h) { return h.name; })
    .join(', ');

  const nextGenNames = ALL_HEROES_LIST
    .filter(function (h) { return h.gen === serverGen + 1; })
    .map(function (h) { return h.name; })
    .join(', ') || 'нет данных';

  // Оставляем блоки до serverGen включительно, serverGen + 1 помечаем как «скоро выйдет», остальное вырезаем
  prompt = prompt.replace(/\[GEN_(\d+)\]([\s\S]*?)\[\/GEN_\1\]/g, function (_, genStr, inner) {
    const g = Number(genStr);
    const cleanInner = String(inner || '').trim();
    if (!cleanInner) return '';
    if (g <= serverGen) {
      return cleanInner;
    }
    if (g === serverGen + 1) {
      return '• СЛЕДУЮЩЕЕ ПОКОЛЕНИЕ G' + g + ' (скоро выйдет — ТОЛЬКО для советов по подготовке, в бою сейчас НЕ использовать):\n' + cleanInner;
    }
    return '';
  });

  prompt = prompt
    .replace(/\{\{CURRENT_GEN\}\}/g, String(serverGen))
    .replace(/\{\{NEXT_GEN\}\}/g, String(serverGen + 1))
    .replace(/\{\{FORBIDDEN_FROM_GEN\}\}/g, String(serverGen + 2))
    .replace(/\{\{ALLOWED_HEROES\}\}/g, allowedNames)
    .replace(/\{\{NEXT_GEN_HEROES\}\}/g, nextGenNames)
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (kbContext) {
    prompt += kbContext;
  }

  if (Array.isArray(preImages) && preImages.length > 0) {
    const captions = preImages
      .map(function (im) { return im.caption || 'Изображение'; })
      .filter(function (v, idx, arr) { return arr.indexOf(v) === idx; })
      .join(', ');
    prompt += '\n\nВАЖНО — ИЗОБРАЖЕНИЯ УЖЕ ПРИКРЕПЛЕНЫ К ЭТОМУ ОТВЕТУ:\n' +
      'Портал АВТОМАТИЧЕСКИ отобразит под твоим текстом ' + preImages.length + ' изобр. по теме: ' + captions + '. ' +
      'КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО писать фразу «Точных цифр по этому вопросу у меня пока нет в базе» или говорить, что у тебя нет картинок! ' +
      'Просто кратко напиши, что прикрепила изображения по теме «' + captions + '» ниже (их можно увеличить кликом), и при необходимости добавь 1–2 полезных факта по теме.';
  } else {
    const normQ = normalizeKbText_(question);
    const asksImages = normQ.indexOf('картинк') !== -1 || normQ.indexOf('скрин') !== -1 ||
      normQ.indexOf('изображ') !== -1 || normQ.indexOf('фото') !== -1 || normQ.indexOf('схем') !== -1;
    if (asksImages) {
      prompt += '\n\nИНФОРМАЦИЯ ОБ ИЗОБРАЖЕНИЯХ:\n' +
        'По этой теме в базе сейчас нет прикреплённых картинок. Спокойно сообщи, что скриншотов именно по этому событию пока нет в базе, и при необходимости дай краткую текстовую справку.';
    }
  }

  const playerContext = buildPlayerAiContext_(userRow, serverGen);
  if (playerContext) {
    prompt += '\n' + playerContext;
  }

  if (rosterContext) {
    prompt += '\n' + rosterContext;
  }

  return prompt;
}

function handleAiChat_(body, user, rows, userRow) {
  if (!user) {
    return respond({ ok: false, error: 'Требуется авторизация на портале.' });
  }

  const isUnlimited = !!(user.isOfficer || user.isOwner);
  const DAILY_LIMIT = 10;
  const props = PropertiesService.getScriptProperties();

  const limitPropKey = getAiLimitPropKey_(user);
  const usedCount = Number(props.getProperty(limitPropKey) || 0);

  if (!isUnlimited && usedCount >= DAILY_LIMIT) {
    return respond({
      ok: false,
      error: 'Дневной лимит (10 вопросов) исчерпан. Новые вопросы откроются завтра в 00:00 МСК.',
      remaining: 0
    });
  }

  const question = String(body.message || '').trim().slice(0, 1500);
  if (!question) {
    return respond({ ok: false, error: 'Введите вопрос.' });
  }

  const apiKey = String(props.getProperty('GEMINI_API_KEY') || '').trim();
  if (!apiKey) {
    return respond({ ok: false, error: 'Ключ GEMINI_API_KEY не задан в Свойствах скрипта.' });
  }

  const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
  const serverGen = detectServerGenFromRows_(rows);
  const kbResult = findKnowledgeBaseMatches_(question, history, serverGen);
  const preImages = collectAiResponseImages_(question, '', serverGen, kbResult.images, history);
  const rosterContext = (user.isOfficer || user.isOwner)
    ? buildAllianceRosterAiContext_(rows, user, serverGen, question)
    : '';
  const systemPrompt = buildDynamicAiPrompt_(serverGen, userRow, kbResult.contextText, preImages, question, rosterContext);

  const contents = [];
  history.forEach(function (h) {
    if (h && h.text) {
      contents.push({
        role: h.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(h.text).slice(0, 1200) }]
      });
    }
  });
  contents.push({ role: 'user', parts: [{ text: question }] });

  const models = [
    'gemini-3.5-flash-lite',
    'gemini-flash-lite-latest',
    'gemini-3.1-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.8-flash'
  ];

  const payload = {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: contents,
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: 2048
    }
  };

  let lastCode = 0;
  let lastDetails = '';

  try {
    for (let i = 0; i < models.length; i++) {
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + models[i] + ':generateContent';
      const resp = UrlFetchApp.fetch(url, {
        method: 'post',
        contentType: 'application/json',
        headers: {
          'x-goog-api-key': apiKey
        },
        payload: JSON.stringify(payload),
        muteHttpExceptions: true
      });

      const code = resp.getResponseCode();
      const rawText = resp.getContentText() || '';
      let json = {};
      try {
        json = JSON.parse(rawText);
      } catch (parseErr) {
        lastCode = code;
        lastDetails = 'некорректный ответ сервера';
        continue;
      }

      if (code === 200 && json.candidates && json.candidates[0]) {
        const parts = (json.candidates[0].content && json.candidates[0].content.parts) || [];
        const replyText = parts
          .filter(function (p) { return p && p.text && !p.thought; })
          .map(function (p) { return p.text; })
          .join('\n')
          .trim();

        if (!replyText) {
          return respond({ ok: false, error: 'ИИ вернул пустой ответ. Попробуйте переформулировать вопрос.' });
        }

        const isGapReply = logAiKnowledgeGap_(user.nick, question, replyText);
        const attachedImages = isGapReply
          ? []
          : (preImages.length > 0
              ? preImages
              : collectAiResponseImages_(question, replyText, serverGen, [], history));

        let remaining = '∞';
        if (!isUnlimited) {
          const nextCount = usedCount + 1;
          props.setProperty(limitPropKey, String(nextCount));
          remaining = Math.max(0, DAILY_LIMIT - nextCount);
        }

        return respond({
          ok: true,
          reply: replyText,
          remaining: remaining,
          detectedGen: serverGen,
          images: attachedImages
        });
      }

      lastCode = code;
      lastDetails = (json.error && json.error.message) ? ' — ' + json.error.message : '';

      if (code === 503 || code === 429 || code === 404) {
        continue;
      }

      break;
    }

    if (lastCode === 429 || lastCode === 503) {
      return respond({ ok: false, error: 'Серверы ИИ сейчас перегружены. Попробуйте отправить вопрос через минуту.' });
    }
    return respond({ ok: false, error: 'ИИ не смог ответить (код ' + lastCode + lastDetails + ').' });
  } catch (err) {
    return respond({ ok: false, error: 'Ошибка соединения с ИИ: ' + err.message });
  }
}

function migrateToV7Safe() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const pSheet = ss.getSheetByName(SHEET_PLAYERS);
  if (!pSheet) {
    SpreadsheetApp.getUi().alert('Лист "' + SHEET_PLAYERS + '" не найден!');
    return;
  }

  const lastRow = pSheet.getLastRow();
  if (lastRow < 2) {
    applySheetValidations();
    rebuildAllHeroesSheet();
    SpreadsheetApp.getUi().alert('Таблица пуста, заголовки и списки обновлены до V7!');
    return;
  }

  const lastCol = pSheet.getLastColumn();
  const rawData = pSheet.getRange(1, 1, lastRow, lastCol).getValues();
  const oldHeaders = rawData[0].map(h => String(h || '').toLowerCase().trim());

  // Проверяем, есть ли уже колонка "Альянс" (в V6/V7 она на 2-й позиции)
  const hasAllianceCol = oldHeaders.includes('альянс');

  const newHeaders = [
    'Ник игрока',          // A
    'Альянс',              // B
    'ID игрока',           // C
    'Роль',                // D
    'Личный Пароль',       // E
    'Статус',              // F
    'Вместимость сбора',   // G
    'Размер марша',        // H
    'Уровень печи',        // I
    'Тир войск',           // J
    'Количество маршей',   // K
    'Посещаемость (%)',    // L
    'ТОП Снаряжение',      // M
    'Сообщение игроку',    // N
    'Обновлено',           // O
    'Данные_Героев'        // P
  ];

  const migratedRows = [];

  for (let i = 1; i < rawData.length; i++) {
    const r = rawData[i];
    if (!r[0] && !r[1] && !r[2]) continue;

    if (hasAllianceCol) {
      // Переход с V6 на V7: обновляем только колонку D (Ранг -> Роль: Владелец / Офицер / Боец)
      let heroesObj = {};
      try { if (r[15]) heroesObj = JSON.parse(r[15]); } catch (e) {}
      const topEq = heroesObj._topEquipment || {};

      migratedRows.push([
        String(r[0] || '').trim(),
        String(r[1] || 'Основа').trim(),
        String(r[2] || '').trim(),
        normalizeRole(r[3]),
        String(r[4] || '').trim(),
        String(r[5] || 'Активен').trim(),
        Number(r[6]) || 0,
        Number(r[7]) || 0,
        String(r[8] || ''),
        String(r[9] || ''),
        Number(r[10]) || 5,
        r[11] !== undefined && r[11] !== '' ? Number(r[11]) : 100,
        formatAllTopEquipmentSummary(topEq),
        String(r[13] || ''),
        String(r[14] || nowMsk()),
        String(r[15] || '{}')
      ]);
    } else {
      // Переход с V5 на V7: вставляем колонку "Альянс" и переводим ранги в роли
      const jsonStr = String(r[12] || r[r.length - 1] || '{}');
      let heroesObj = {};
      try { heroesObj = JSON.parse(jsonStr); } catch (e) {}
      const topEq = heroesObj._topEquipment || {};
      const detectedAlliance = heroesObj._alliance || 'Основа';

      migratedRows.push([
        String(r[0] || '').trim(),
        detectedAlliance,
        String(r[1] || '').trim(),
        normalizeRole(r[2]),
        String(r[3] || '').trim(),
        String(r[4] || 'Активен').trim(),
        Number(r[5]) || 0,
        Number(r[6]) || 0,
        String(r[7] || ''),
        String(r[8] || ''),
        Number(r[9]) || 5,
        r[10] !== undefined && r[10] !== '' ? Number(r[10]) : 100,
        formatAllTopEquipmentSummary(topEq),
        '',
        String(r[11] || nowMsk()),
        jsonStr
      ]);
    }
  }

  // Безопасно перезаписываем структуру листа игроков перенесёнными строками
  pSheet.clear();
  pSheet.getRange(1, 1, 1, newHeaders.length).setValues([newHeaders])
    .setFontWeight('bold')
    .setBackground('#0f172a')
    .setFontColor('#38bdf8');
  pSheet.setFrozenRows(1);

  if (migratedRows.length > 0) {
    pSheet.getRange(2, 1, migratedRows.length, newHeaders.length).setValues(migratedRows);
  }

  // Применяем новые выпадающие списки, подсветку дублей и пересобираем матрицу 65 героев
  applySheetValidations();
  applyDuplicatePasswordHighlight();
  rebuildAllHeroesSheet();

  try {
    SpreadsheetApp.getUi().alert(`Миграция на V7 успешно завершена! Сохранено и обновлено карточек: ${migratedRows.length}`);
  } catch (e) {}
}

// =========================================================================
// БАЗА ЗНАНИЙ ИСКРЫ V2 (ЧАНКОВЫЙ КЭШ + КАРТИНКИ + АВТОИМПОРТ BELAYAMGLA.RU)
// =========================================================================

const KB_SHEET_NAME = 'База знаний';
const KB_GAPS_SHEET_NAME = 'Пробелы ИИ';
const KB_CACHE_PREFIX = 'harmony_kb_v2_';
const KB_CACHE_META_KEY = 'harmony_kb_v2_meta';
const KB_CACHE_TTL_SEC = 300;   // Кэш на 5 минут
const KB_CHUNK_SIZE = 80000;    // Размер одного чанка кэша (<100 КБ)
const KB_MAX_ARTICLES = 3;      // Максимум статей из базы на 1 вопрос
const KB_MAX_CHARS = 7500;      // Лимит текста базы на 1 запрос к ИИ
const KB_IMPORT_MAX_CHARS = 4800;

/**
 * Создаёт лист «База знаний» или безопасно добавляет новые столбцы F (Изображения) и G (Источник URL)
 * к уже существующему листу, не затрагивая твои ручные записи.
 */
function setupKnowledgeBaseSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(KB_SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(KB_SHEET_NAME);
  }

  const headers = [
    'Активно',
    'Тема',
    'Ключевые слова (через запятую)',
    'Поколение (от)',
    'Информация (точные факты, цифры, тактика)',
    'Изображения',
    'Источник URL'
  ];

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#0f172a')
      .setFontColor('#38bdf8');
    sheet.setFrozenRows(1);

    const starterRows = [
      [
        'Всегда',
        'Внутренние правила альянса «Гармония»',
        'гармония, правила, ловушка, время, лимит, код, lolka, расписание',
        1,
        'Внутренние правила альянса «Гармония»:\n• Время Ловушки 1 и 2: (впиши сюда актуальное время по МСК).\n• Лимит марша на вступление в сборы на Медведя: (впиши ваш лимит, например 90 000).\n• Для получения кода доступа на портал или добавления в lolka нужно писать офицерам R4 или лидеру R5 в личные сообщения в игре.',
        '',
        ''
      ],
      [
        'Да',
        'Осколки героя по звёздам (точные цифры)',
        'осколк, фрагмент, звезд, лычк, сколько нужно, 4 звезды, 5 звезд',
        1,
        'Точное количество осколков для прокачки мифического/эпического героя:\n• Открытие (0★): 10 осколков.\n• 0★ → 1★: 10 осколков (всего 10).\n• 1★ → 2★: 40 осколков (всего 50).\n• 2★ → 3★: 115 осколков (всего 165).\n• 3★ → 4★: 300 осколков (всего 465 — открывает 5-й уровень всех навыков).\n• 4★ → 5★: 600 осколков (всего 1065 с нуля до 5★).\nТакже можно быстро посчитать разницу в разделе «Калькуляторы» на нашем портале.',
        '',
        ''
      ],
      [
        'Да',
        'Колесо удачи (пороги сундуков)',
        'колес, крутк, самоцвет, рулетк, сундук',
        1,
        'Оптимальные пороги круток в Колесе удачи (Lucky Wheel) ради бонусных сундуков с осколками:\n• 35 круток — минимальный старт, чтобы просто открыть героя.\n• 70 круток — хороший экономный порог для F2P.\n• 120 круток — лучший максимум за один заход (забирает последний сундук).\nНе трать самоцветы на промежуточное число круток (например 50 или 95) — копи ровно до порога сундука.',
        '',
        ''
      ]
    ];

    sheet.getRange(2, 1, starterRows.length, headers.length).setValues(starterRows);
    sheet.setColumnWidth(1, 95);
    sheet.setColumnWidth(2, 240);
    sheet.setColumnWidth(3, 280);
    sheet.setColumnWidth(4, 120);
    sheet.setColumnWidth(5, 620);
    sheet.setColumnWidth(6, 260);
    sheet.setColumnWidth(7, 220);
    sheet.getRange(2, 1, starterRows.length, headers.length).setWrap(true).setVerticalAlignment('top');
  } else {
    ensureKbExtraColumns_(sheet);
  }

  clearKnowledgeBaseCache();
  Logger.log('Лист «' + KB_SHEET_NAME + '» готов (столбцы A–G)!');
}

function ensureKbExtraColumns_(sheet) {
  if (!sheet) return;
  if (sheet.getMaxColumns() < 7) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), 7 - sheet.getMaxColumns());
  }
  const f1 = String(sheet.getRange(1, 6).getValue() || '').trim();
  const g1 = String(sheet.getRange(1, 7).getValue() || '').trim();
  if (!f1) {
    sheet.getRange(1, 6).setValue('Изображения').setFontWeight('bold').setBackground('#0f172a').setFontColor('#38bdf8');
    sheet.setColumnWidth(6, 260);
  }
  if (!g1) {
    sheet.getRange(1, 7).setValue('Источник URL').setFontWeight('bold').setBackground('#0f172a').setFontColor('#38bdf8');
    sheet.setColumnWidth(7, 220);
  }
}

/**
 * Полностью очищает чанковый кэш Базы знаний.
 */
function clearKnowledgeBaseCache() {
  try {
    const cache = CacheService.getScriptCache();
    const keys = [KB_CACHE_META_KEY, 'harmony_kb_rows_v1'];
    for (let i = 0; i < 20; i++) {
      keys.push(KB_CACHE_PREFIX + i);
    }
    cache.removeAll(keys);
  } catch (e) {}
}

/**
 * Нормализация текста для устойчивого поиска (нижний регистр, ё -> е, без лишних символов).
 */
function normalizeKbText_(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/ё/g, 'е')
    .replace(/[^a-zа-я0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseKbImageList_(rawStr) {
  return String(rawStr || '')
    .split(/[\n,;]+/)
    .map(function (s) { return s.trim(); })
    .filter(function (s) {
      return s.length > 3 && (
        s.indexOf('http://') === 0 ||
        s.indexOf('https://') === 0 ||
        s.indexOf('Hero_cards/') === 0 ||
        s.indexOf('Heroes/') === 0 ||
        s.indexOf('kb_images/') === 0 ||
        s.indexOf('assets/') === 0
      );
    });
}

/**
 * Читает строки из листа «База знаний» с чанковым кэшированием на 5 минут (обходит лимит 100 КБ).
 */
function getKnowledgeBaseRows_() {
  const cache = CacheService.getScriptCache();
  try {
    const metaRaw = cache.get(KB_CACHE_META_KEY);
    if (metaRaw) {
      const meta = JSON.parse(metaRaw);
      if (meta && meta.count > 0) {
        const chunkKeys = [];
        for (let c = 0; c < meta.count; c++) {
          chunkKeys.push(KB_CACHE_PREFIX + c);
        }
        const chunkMap = cache.getAll(chunkKeys);
        let joined = '';
        let complete = true;
        for (let c = 0; c < meta.count; c++) {
          const part = chunkMap[KB_CACHE_PREFIX + c];
          if (part === undefined || part === null) {
            complete = false;
            break;
          }
          joined += part;
        }
        if (complete && joined) {
          const parsed = JSON.parse(joined);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    }
  } catch (e) {}

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(KB_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return [];

  const readCols = Math.min(Math.max(sheet.getLastColumn(), 5), 7);
  const values = sheet.getRange(2, 1, sheet.getLastRow() - 1, readCols).getValues();
  const rows = [];

  for (let i = 0; i < values.length; i++) {
    const statusRaw = String(values[i][0] || '').trim().toLowerCase();
    if (!statusRaw || statusRaw === 'нет' || statusRaw === 'no' || statusRaw === '0' || statusRaw === 'false') {
      continue;
    }
    const isAlways = (statusRaw === 'всегда' || statusRaw === 'always');
    const title = String(values[i][1] || '').trim();
    const keywordsRaw = String(values[i][2] || '').trim();
    const minGen = Number(values[i][3]) || 1;
    const content = String(values[i][4] || '').trim();
    const images = readCols >= 6 ? parseKbImageList_(values[i][5]) : [];

    if (!title && !content) continue;

    const keywords = keywordsRaw
      .split(/[,;\n]+/)
      .map(function (k) { return normalizeKbText_(k); })
      .filter(function (k) { return k.length >= 2; });

    rows.push({
      always: isAlways,
      title: title,
      normTitle: normalizeKbText_(title),
      keywords: keywords,
      minGen: minGen,
      content: content,
      images: images
    });
  }

  try {
    const json = JSON.stringify(rows);
    const totalChunks = Math.ceil(json.length / KB_CHUNK_SIZE);
    if (totalChunks > 0 && totalChunks <= 18) {
      const toCache = {};
      for (let c = 0; c < totalChunks; c++) {
        toCache[KB_CACHE_PREFIX + c] = json.slice(c * KB_CHUNK_SIZE, (c + 1) * KB_CHUNK_SIZE);
      }
      toCache[KB_CACHE_META_KEY] = JSON.stringify({ count: totalChunks });
      cache.putAll(toCache, KB_CACHE_TTL_SEC);
    }
  } catch (e) {}

  return rows;
}

/**
 * Проверяет совпадение ключевого слова (короткие <=3 симв. по целому слову, длинные >=4 по корню/подстроке).
 */
function kbTermMatches_(normText, textWords, term) {
  if (!term || !normText) return false;
  if (term.indexOf(' ') !== -1) {
    return normText.indexOf(term) !== -1;
  }
  if (term.length <= 3) {
    return textWords.indexOf(term) !== -1;
  }
  return normText.indexOf(term) !== -1;
}

const KB_TITLE_STOPWORDS = {
  'событие': 1, 'события': 1, 'событию': 1, 'событии': 1, 'событий': 1, 'событ': 1,
  'ивент': 1, 'ивента': 1, 'ивенту': 1, 'ивенте': 1, 'герой': 1, 'герои': 1,
  'героев': 1, 'героя': 1, 'герое': 1, 'белая': 1, 'мгла': 1, 'выживание': 1,
  'игра': 1, 'игре': 1, 'игры': 1, 'таблица': 1, 'правила': 1, 'статья': 1,
  'новости': 1, 'гайд': 1, 'информация': 1, 'точные': 1, 'цифры': 1,
  'альянс': 1, 'альянса': 1, 'картинка': 1, 'картинки': 1, 'скрин': 1, 'скрины': 1
};

const KB_QUERY_STOPWORDS = {
  'расскажи': 1, 'подскажи': 1, 'скажи': 1, 'объясни': 1, 'покажи': 1, 'напиши': 1,
  'какие': 1, 'какой': 1, 'какая': 1, 'какое': 1, 'сколько': 1, 'когда': 1, 'почему': 1,
  'нужно': 1, 'можно': 1, 'надо': 1, 'пожалуйста': 1, 'привет': 1, 'искра': 1,
  'ивент': 1, 'ивента': 1, 'ивенте': 1, 'событие': 1, 'события': 1, 'событию': 1, 'событии': 1,
  'игре': 1, 'игры': 1, 'игра': 1, 'белая': 1, 'мгла': 1, 'выживание': 1,
  'вопрос': 1, 'просто': 1, 'меня': 1, 'будет': 1, 'если': 1, 'есть': 1,
  'этом': 1, 'этому': 1, 'этой': 1, 'этого': 1, 'этих': 1, 'этот': 1, 'него': 1,
  'картинка': 1, 'картинки': 1, 'картинку': 1, 'скрин': 1, 'скрины': 1, 'фото': 1,
  'инфа': 1, 'информация': 1, 'подробнее': 1, 'дальше': 1, 'лучше': 1, 'проходит': 1
};

function expandKbQuerySynonyms_(normText) {
  if (!normText) return '';
  let out = normText;
  const words = out.split(' ');
  const rules = [
    { match: ['килл', 'kill', 'ке', 'ke', 'братьев по оружию'], add: 'братья по оружию' },
    { match: ['колесо удачи', 'рулетк'], add: 'колесо фортуны' },
    { match: ['безумный джо', 'безумного джо', 'сумасшедш'], add: 'безумная джо' },
    { match: ['литейк', 'литейная', 'литейную'], add: 'битва за литейную' },
    { match: ['промокод', 'гифт', 'gift'], add: 'подарочные коды' },
    { match: ['печь', 'печи', 'печка', 'печку'], add: 'топка' },
    { match: ['ловушка на медведя', 'мишк', 'медвед'], add: 'охота на медведя' },
    { match: ['хог', 'hog', 'зал губернатора'], add: 'зал губернаторов' },
    { match: ['рыбалк'], add: 'рыболовный турнир' },
    { match: ['хижина мии', 'гадание мии'], add: 'хижина предсказаний мии' },
    { match: ['уборке снега', 'уборка снега', 'убирать снег', 'чистить снег', 'расчистк', 'снег'], add: 'снегоуборщики' },
    { match: ['эксклюзивн', 'виджет', 'пушк'], add: 'ковка эксклюзивного снаряжения' },
    { match: ['наемник', 'наемников'], add: 'престиж наемника' },
    { match: ['театр'], add: 'бродячий театр' },
    { match: ['энигм'], add: 'хранилище энигмы' },
    { match: ['джин'], add: 'месть джины' },
    { match: ['полярн', 'звер'], add: 'усмирение зверей' },
    { match: ['сверхурочн'], add: 'сверхурочная работа' },
    { match: ['экипировк', 'талисман'], add: 'полная экипировка' }
  ];

  for (let i = 0; i < rules.length; i++) {
    const r = rules[i];
    let hit = false;
    for (let j = 0; j < r.match.length; j++) {
      const m = r.match[j];
      if (m.length <= 3) {
        if (words.indexOf(m) !== -1) { hit = true; break; }
      } else if (out.indexOf(m) !== -1) {
        hit = true; break;
      }
    }
    if (hit && out.indexOf(r.add) === -1) {
      out += ' ' + r.add;
    }
  }
  return out;
}

function getCleanKbTitle_(row) {
  return String(row.normTitle || '').replace(/^(событие|герой)\s+/, '').trim();
}

function scoreKbAgainstText_(row, normText, words, weight) {
  if (!normText) return 0;
  let score = 0;

  const cleanTitle = getCleanKbTitle_(row);
  if (cleanTitle.length >= 4 && normText.indexOf(cleanTitle) !== -1) {
    score += Math.round(35 * weight);
  }

  for (let k = 0; k < row.keywords.length; k++) {
    const kw = row.keywords[k];
    if (KB_TITLE_STOPWORDS[kw]) continue;
    if (kbTermMatches_(normText, words, kw)) {
      score += Math.round((10 + Math.min(kw.length, 10)) * weight);
    }
  }

  const titleWords = cleanTitle.split(' ').filter(function (w) {
    return w.length >= 4 && !KB_TITLE_STOPWORDS[w];
  });
  for (let t = 0; t < titleWords.length; t++) {
    const tw = titleWords[t];
    const stem = tw.length >= 6 ? tw.slice(0, tw.length - 2) : tw;
    if (stem.length >= 4 && !KB_TITLE_STOPWORDS[stem] && normText.indexOf(stem) !== -1) {
      score += Math.round(7 * weight);
    }
  }

  return score;
}

function scoreKbExactTitleOnly_(row, normText, weight) {
  if (!normText) return 0;
  const cleanTitle = getCleanKbTitle_(row);
  if (cleanTitle.length >= 4 && normText.indexOf(cleanTitle) !== -1) {
    return Math.round(35 * weight);
  }
  return 0;
}

/**
 * Полнотекстовый поиск по содержимому статей на случай, если игрок перефразировал название.
 */
function scoreKbByContent_(row, stems) {
  if (!stems.length || !row.content) return 0;
  const normBody = normalizeKbText_(row.content);
  if (!normBody) return 0;

  let hits = 0;
  for (let i = 0; i < stems.length; i++) {
    if (normBody.indexOf(stems[i]) !== -1) hits++;
  }
  if (hits === 0) return 0;
  if (stems.length >= 2 && hits < 2) return 0;
  return hits * 11;
}

/**
 * Определяет, ссылается ли вопрос на предыдущую тему диалога (например: «Покажи картинки по этому событию»).
 */
function isFollowUpQuestion_(normMsg, msgWords) {
  if (!normMsg) return false;
  const refWords = ['это', 'этом', 'этому', 'этой', 'этого', 'этих', 'этот', 'эта', 'него', 'нее', 'них', 'его', 'ее', 'там', 'подробнее', 'дальше', 'еще'];
  for (let i = 0; i < refWords.length; i++) {
    if (msgWords.indexOf(refWords[i]) !== -1) return true;
  }
  if (/^(а |и |но )?(какие|сколько|когда|что|где|как|покажи|скинь)\b/.test(normMsg)) {
    const meaningful = msgWords.filter(function (w) { return w.length >= 4 && !KB_QUERY_STOPWORDS[w]; });
    if (meaningful.length <= 1) return true;
  }
  return false;
}

/**
 * Подбирает релевантные статьи и привязанные к ним картинки из «Базы знаний».
 */
function findKnowledgeBaseMatches_(userMessage, history, currentGen) {
  const rows = getKnowledgeBaseRows_();
  if (!rows.length) return { contextText: '', images: [] };

  const genLimit = Number(currentGen) || 17;
  const eligibleRows = [];
  const alwaysRows = [];
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].minGen > genLimit) continue;
    if (rows[i].always) alwaysRows.push(rows[i]);
    else eligibleRows.push(rows[i]);
  }

  const rawNormMsg = normalizeKbText_(userMessage);
  const rawWords = rawNormMsg ? rawNormMsg.split(' ') : [];
  const expandedMsg = expandKbQuerySynonyms_(rawNormMsg);
  const msgWords = expandedMsg ? expandedMsg.split(' ') : [];

  // 1. Прямой поиск по заголовкам, ключевым словам и синонимам
  const scoredMap = {};
  let bestDirectScore = 0;
  for (let i = 0; i < eligibleRows.length; i++) {
    const s = scoreKbAgainstText_(eligibleRows[i], expandedMsg, msgWords, 1.0);
    if (s > 0) {
      scoredMap[i] = s;
      if (s > bestDirectScore) bestDirectScore = s;
    }
  }

  // 2. Если по заголовкам не нашлось — ищем по самому тексту статей (перефразированные вопросы)
  if (bestDirectScore < 14) {
    const stems = rawWords
      .filter(function (w) { return w.length >= 4 && !KB_QUERY_STOPWORDS[w]; })
      .map(function (w) { return w.length >= 6 ? w.slice(0, w.length - 2) : (w.length === 5 ? w.slice(0, 4) : w); })
      .filter(function (v, idx, arr) { return v.length >= 4 && arr.indexOf(v) === idx; });

    if (stems.length > 0) {
      for (let i = 0; i < eligibleRows.length; i++) {
        const cs = scoreKbByContent_(eligibleRows[i], stems);
        if (cs > 0) {
          scoredMap[i] = (scoredMap[i] || 0) + cs;
          if (scoredMap[i] > bestDirectScore) bestDirectScore = scoredMap[i];
        }
      }
    }
  }

  // 3. В историю диалога заглядываем ТОЛЬКО если вопрос реально является уточнением («по этому событию», «подробнее» и т. п.)
  if (bestDirectScore < 14 && isFollowUpQuestion_(rawNormMsg, rawWords) && Array.isArray(history) && history.length > 0) {
    for (let hIdx = history.length - 1; hIdx >= 0; hIdx--) {
      const h = history[hIdx];
      if (!h || !h.text) continue;
      const expandedHist = expandKbQuerySynonyms_(normalizeKbText_(h.text));
      if (!expandedHist) continue;

      let turnBest = 0;
      const turnScores = {};

      if (h.role === 'user') {
        const hWords = expandedHist.split(' ');
        for (let i = 0; i < eligibleRows.length; i++) {
          const s = scoreKbAgainstText_(eligibleRows[i], expandedHist, hWords, 0.9);
          if (s > 0) {
            turnScores[i] = s;
            if (s > turnBest) turnBest = s;
          }
        }
      } else {
        const modelSlice = expandedHist.slice(0, 700);
        for (let i = 0; i < eligibleRows.length; i++) {
          const s = scoreKbExactTitleOnly_(eligibleRows[i], modelSlice, 0.85);
          if (s > 0) {
            turnScores[i] = s;
            if (s > turnBest) turnBest = s;
          }
        }
      }

      if (turnBest >= 14) {
        const keys = Object.keys(turnScores);
        for (let k = 0; k < keys.length; k++) {
          const idx = Number(keys[k]);
          scoredMap[idx] = (scoredMap[idx] || 0) + turnScores[idx];
        }
        break;
      }
    }
  }

  const scoredItems = [];
  const mapKeys = Object.keys(scoredMap);
  for (let k = 0; k < mapKeys.length; k++) {
    const idx = Number(mapKeys[k]);
    if (scoredMap[idx] >= 7) {
      scoredItems.push({ row: eligibleRows[idx], score: scoredMap[idx] });
    }
  }
  scoredItems.sort(function (a, b) { return b.score - a.score; });

  const alwaysItems = alwaysRows.map(function (r) {
    return { row: r, score: scoreKbAgainstText_(r, expandedMsg, msgWords, 1.0) };
  });

  const selected = [];
  for (let i = 0; i < alwaysItems.length; i++) {
    selected.push(alwaysItems[i]);
  }
  for (let i = 0; i < scoredItems.length && (selected.length - alwaysItems.length) < KB_MAX_ARTICLES; i++) {
    selected.push(scoredItems[i]);
  }

  if (!selected.length) return { contextText: '', images: [] };

  const blocks = [];
  let totalChars = 0;
  for (let i = 0; i < selected.length; i++) {
    const item = selected[i].row;
    const block = '--- [' + item.title + '] ---\n' + item.content;
    if (totalChars + block.length > KB_MAX_CHARS && blocks.length > 0) break;
    blocks.push(block);
    totalChars += block.length;
  }

  // Картинки берём строго из главной совпавшей статьи
  const images = [];
  const seenUrls = {};
  if (scoredItems.length > 0) {
    const topScore = scoredItems[0].score;
    for (let i = 0; i < scoredItems.length && i < 2 && images.length < 4; i++) {
      if (i > 0 && scoredItems[i].score < topScore * 0.85) break;
      const art = scoredItems[i].row;
      if (art.images && art.images.length) {
        for (let imgIdx = 0; imgIdx < art.images.length && images.length < 4; imgIdx++) {
          const u = art.images[imgIdx];
          if (!seenUrls[u]) {
            seenUrls[u] = true;
            images.push({ url: u, caption: art.title });
          }
        }
      }
      if (images.length > 0) break;
    }
  } else {
    for (let i = 0; i < alwaysItems.length && images.length < 4; i++) {
      if (alwaysItems[i].score >= 10 && alwaysItems[i].row.images && alwaysItems[i].row.images.length) {
        const art = alwaysItems[i].row;
        for (let imgIdx = 0; imgIdx < art.images.length && images.length < 4; imgIdx++) {
          const u = art.images[imgIdx];
          if (!seenUrls[u]) {
            seenUrls[u] = true;
            images.push({ url: u, caption: art.title });
          }
        }
      }
    }
  }

  const contextText = '\n\n================================================================\n' +
    'ДАННЫЕ ИЗ БАЗЫ ЗНАНИЙ АЛЬЯНСА (ПРИОРИТЕТНЫЙ ИСТОЧНИК ИСТИНЫ)\n' +
    '================================================================\n' +
    blocks.join('\n\n');

  return { contextText: contextText, images: images };
}

function buildKnowledgeBaseContext_(userMessage, history, currentGen) {
  return findKnowledgeBaseMatches_(userMessage, history, currentGen).contextText;
}

/**
 * Умная проверка упоминания героя с учётом русских падежей и частых вариантов написания.
 */
function heroNameMatchesText_(normText, words, heroName) {
  if (!normText || !heroName) return false;
  const normName = normalizeKbText_(heroName);

  const variants = [normName];
  if (normName === 'наталия') variants.push('наталья');
  if (normName === 'райна') variants.push('рейна');
  if (normName === 'мия') variants.push('миа');
  if (normName === 'бахити') variants.push('бахит');

  for (let v = 0; v < variants.length; v++) {
    const name = variants[v];
    if (name.indexOf(' ') !== -1) {
      if (normText.indexOf(name) !== -1) return true;
      continue;
    }

    const lastChar = name.charAt(name.length - 1);
    const stem = name.slice(0, -1);
    let forms = [name];

    if (lastChar === 'а') {
      forms = [name, stem + 'ы', stem + 'и', stem + 'е', stem + 'у', stem + 'ой', stem + 'ою'];
    } else if (lastChar === 'я') {
      forms = [name, stem + 'и', stem + 'е', stem + 'ю', stem + 'ей', stem + 'ею'];
    } else if (lastChar === 'й') {
      forms = [name, stem + 'я', stem + 'ю', stem + 'ем', stem + 'е'];
    } else if ('иоуэюе'.indexOf(lastChar) === -1) {
      forms = [name, name + 'а', name + 'у', name + 'ом', name + 'е', name + 'ы', name + 'и'];
    }

    for (let f = 0; f < forms.length; f++) {
      if (words.indexOf(forms[f]) !== -1) return true;
    }
  }
  return false;
}

/**
 * Собирает финальный список картинок к ответу Искры (карточки упомянутых героев + картинки из Базы знаний).
 */
function collectAiResponseImages_(question, replyText, serverGen, kbImages, history) {
  const result = [];
  const seen = {};
  const MAX_IMAGES = 4;

  function addImg(url, caption) {
    if (!url || seen[url] || result.length >= MAX_IMAGES) return;
    seen[url] = true;
    result.push({ url: url, caption: caption || '' });
  }

  const maxGenAllowed = (Number(serverGen) || 1) + 1;
  const normQ = normalizeKbText_(question);
  const qWords = normQ ? normQ.split(' ') : [];

  // 1. Карточки героев, о которых игрок прямо спросил в вопросе
  for (let i = 0; i < ALL_HEROES_LIST.length && result.length < 3; i++) {
    const h = ALL_HEROES_LIST[i];
    if (h.gen > maxGenAllowed) continue;
    if (heroNameMatchesText_(normQ, qWords, h.name)) {
      addImg('Hero_cards/' + h.name + '+.jpeg', h.name + ' (G' + h.gen + ')');
    }
  }

  // 2. Картинки из главной подобранной статьи листа «База знаний»
  if (Array.isArray(kbImages)) {
    for (let i = 0; i < kbImages.length; i++) {
      addImg(kbImages[i].url, kbImages[i].caption);
    }
  }

  // 3. Если игрок попросил показать карточку героя («покажи его карточку»), проверяем прошлый вопрос и ответ
  const wantsVisual = normQ.indexOf('карточк') !== -1 || normQ.indexOf('покаж') !== -1 ||
    normQ.indexOf('картинк') !== -1 || normQ.indexOf('изображ') !== -1;

  if (wantsVisual && result.length === 0) {
    const fallbackText = replyText || (Array.isArray(history) && history.length
      ? history.slice(-2).map(function (h) { return (h && h.text) || ''; }).join(' ')
      : '');
    if (fallbackText) {
      const normFb = normalizeKbText_(fallbackText);
      const fbWords = normFb ? normFb.split(' ') : [];
      for (let i = 0; i < ALL_HEROES_LIST.length && result.length < 3; i++) {
        const h = ALL_HEROES_LIST[i];
        if (h.gen > maxGenAllowed) continue;
        if (heroNameMatchesText_(normFb, fbWords, h.name)) {
          addImg('Hero_cards/' + h.name + '+.jpeg', h.name + ' (G' + h.gen + ')');
        }
      }
    }
  }

  return result;
}

// =========================================================================
// АВТОИМПОРТЁР СТАТЕЙ И КАРТИНОК С BELAYAMGLA.RU В «БАЗУ ЗНАНИЙ»
// =========================================================================

function decodeHtmlEntities_(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#039;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&laquo;/gi, '«')
    .replace(/&raquo;/gi, '»')
    .replace(/&mdash;/gi, '—')
    .replace(/&ndash;/gi, '–')
    .replace(/&hellip;/gi, '...')
    .replace(/&#(\d+);/g, function (_, code) {
      const n = Number(code);
      return (n >= 32 && n <= 65535) ? String.fromCharCode(n) : '';
    })
    .replace(/&#x([0-9a-f]+);/gi, function (_, hex) {
      const n = parseInt(hex, 16);
      return (n >= 32 && n <= 65535) ? String.fromCharCode(n) : '';
    });
}

function normalizeSourceUrl_(url) {
  return String(url || '').trim().replace(/#.*$/, '').replace(/\/+$/, '').toLowerCase();
}

function htmlToCleanKbText_(html) {
  let s = String(html || '');

  // Удаляем скрипты, стили, формы, навигацию и комментарии
  s = s
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|iframe|form|nav|footer)[^>]*>[\s\S]*?<\/\1>/gi, ' ');

  // Аккуратно превращаем HTML-таблицы в читаемые строки с разделителем " | "
  s = s.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, function (_, tblBody) {
    const rowsOut = [];
    const trMatches = tblBody.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];
    for (let r = 0; r < trMatches.length; r++) {
      const cells = [];
      const cellMatches = trMatches[r].match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/gi) || [];
      for (let c = 0; c < cellMatches.length; c++) {
        const cleanCell = decodeHtmlEntities_(cellMatches[c].replace(/<[^>]+>/g, ' '))
          .replace(/\s+/g, ' ')
          .trim();
        if (cleanCell) cells.push(cleanCell);
      }
      if (cells.length) rowsOut.push('• ' + cells.join(' | '));
    }
    return rowsOut.length ? ('\n' + rowsOut.join('\n') + '\n') : '\n';
  });

  // Заголовки, списки и абзацы
  s = s
    .replace(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi, function (_, inner) {
      const t = decodeHtmlEntities_(inner.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
      return t ? ('\n\n' + t + ':\n') : '\n';
    })
    .replace(/<li[^>]*>/gi, '\n• ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|section|article|blockquote)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ');

  s = decodeHtmlEntities_(s)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (s.length > KB_IMPORT_MAX_CHARS) {
    s = s.slice(0, KB_IMPORT_MAX_CHARS).replace(/\s+\S*$/, '') + '...';
  }
  return s;
}

function extractArticleImages_(html, baseUrl) {
  const images = [];
  const seen = {};
  const originMatch = String(baseUrl || 'https://belayamgla.ru').match(/^https?:\/\/[^\/]+/i);
  const origin = originMatch ? originMatch[0] : 'https://belayamgla.ru';

  const imgTags = String(html || '').match(/<img\b[^>]*>/gi) || [];
  for (let i = 0; i < imgTags.length && images.length < 3; i++) {
    const tag = imgTags[i];
    const mLazy = tag.match(/\b(?:data-lazy-src|data-src|data-original)\s*=\s*["']([^"']+)["']/i);
    const mSrc = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    let url = (mLazy && mLazy[1]) || (mSrc && mSrc[1]) || '';
    url = decodeHtmlEntities_(url).trim();
    if (!url || url.indexOf('data:') === 0) continue;

    if (url.indexOf('//') === 0) url = 'https:' + url;
    else if (url.indexOf('/') === 0) url = origin + url;
    if (url.indexOf('http') !== 0) continue;

    const low = url.toLowerCase();
    if (
      low.indexOf('.svg') !== -1 ||
      low.indexOf('gravatar') !== -1 ||
      low.indexOf('emoji') !== -1 ||
      low.indexOf('s.w.org') !== -1 ||
      low.indexOf('logo') !== -1 ||
      low.indexOf('favicon') !== -1 ||
      low.indexOf('avatar') !== -1 ||
      low.indexOf('1x1') !== -1
    ) {
      continue;
    }

    const wMatch = tag.match(/\bwidth\s*=\s*["']?(\d+)/i);
    if (wMatch && Number(wMatch[1]) > 0 && Number(wMatch[1]) < 80) continue;

    if (!seen[url]) {
      seen[url] = true;
      images.push(url);
    }
  }
  return images;
}

function detectHeroGenFromTitle_(title) {
  const norm = normalizeKbText_(title);
  const words = norm ? norm.split(' ') : [];
  for (let i = 0; i < ALL_HEROES_LIST.length; i++) {
    const h = ALL_HEROES_LIST[i];
    if (heroNameMatchesText_(norm, words, h.name)) {
      return h.gen;
    }
  }
  return 1;
}

function generateKbKeywords_(title) {
  const stopWords = {
    'событие': 1, 'герой': 1, 'белая': 1, 'мгла': 1, 'выживание': 1, 'whiteout': 1,
    'survival': 1, 'игра': 1, 'игре': 1, 'игры': 1, 'для': 1, 'как': 1, 'что': 1,
    'это': 1, 'при': 1, 'или': 1, 'под': 1, 'над': 1, 'про': 1, 'все': 1, 'всё': 1
  };

  const cleanTitle = normalizeKbText_(title)
    .replace(/^(событие|герой)\s+/, '')
    .trim();

  const terms = [];
  const seen = {};
  function pushTerm(t) {
    const clean = normalizeKbText_(t);
    if (!clean || clean.length < 2 || seen[clean]) return;
    seen[clean] = true;
    terms.push(clean);
  }

  if (cleanTitle) pushTerm(cleanTitle);

  const words = cleanTitle.split(' ');
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (w.length < 3 || stopWords[w]) continue;
    if (w.length >= 6) {
      pushTerm(w.slice(0, w.length - 1));
      if (w.length >= 8) pushTerm(w.slice(0, w.length - 2));
    } else {
      pushTerm(w);
    }
  }

  // Популярные синонимы игроков
  if (cleanTitle.indexOf('колесо фортуны') !== -1) {
    pushTerm('колесо удачи'); pushTerm('рулетк'); pushTerm('колес');
  }
  if (cleanTitle.indexOf('топк') !== -1) {
    pushTerm('печ'); pushTerm('печь'); pushTerm('кристалл'); pushTerm('fc');
  }
  if (cleanTitle.indexOf('подарочные коды') !== -1 || cleanTitle.indexOf('коды') !== -1) {
    pushTerm('промокод'); pushTerm('гифт'); pushTerm('gift'); pushTerm('код');
  }
  if (cleanTitle.indexOf('безумн') !== -1 && cleanTitle.indexOf('джо') !== -1) {
    pushTerm('безумный джо'); pushTerm('джо');
  }
  if (cleanTitle.indexOf('литей') !== -1) {
    pushTerm('литейк'); pushTerm('литейная');
  }
  if (cleanTitle.indexOf('медвед') !== -1) {
    pushTerm('ловушк'); pushTerm('медвед');
  }
  if (cleanTitle.indexOf('братья по оружию') !== -1) {
    pushTerm('ke'); pushTerm('ке'); pushTerm('убийств');
  }

  return terms.slice(0, 12).join(', ');
}

function shouldSkipImportedTitle_(title) {
  const low = normalizeKbText_(title);
  if (!low) return true;
  const skipList = ['политика конфиденциальности', 'privacy policy', 'контакты', 'о сайте', 'карта сайта', 'главная'];
  for (let i = 0; i < skipList.length; i++) {
    if (low === skipList[i] || low.indexOf(skipList[i]) !== -1) return true;
  }
  return false;
}

function fetchWpRestCollection_(endpointBase) {
  const items = [];
  for (let page = 1; page <= 10; page++) {
    const url = endpointBase + '?per_page=100&page=' + page;
    const resp = UrlFetchApp.fetch(url, {
      method: 'get',
      muteHttpExceptions: true,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': 'application/json'
      }
    });

    const code = resp.getResponseCode();
    if (code !== 200) {
      if (page === 1) return null;
      break;
    }

    let arr = null;
    try {
      arr = JSON.parse(resp.getContentText() || '[]');
    } catch (e) {
      return page === 1 ? null : items;
    }

    if (!Array.isArray(arr) || arr.length === 0) break;
    for (let i = 0; i < arr.length; i++) {
      items.push(arr[i]);
    }
    if (arr.length < 100) break;
  }
  return items;
}

function fetchSingleHtmlArticle_(url) {
  const resp = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    }
  });
  if (resp.getResponseCode() !== 200) {
    throw new Error('Сайт вернул код ' + resp.getResponseCode());
  }

  const html = resp.getContentText() || '';
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  let title = (h1Match && h1Match[1]) || (titleMatch && titleMatch[1]) || url;
  title = decodeHtmlEntities_(title.replace(/<[^>]+>/g, ' ')).replace(/\s*[-–|—]\s*Белая мгла.*$/i, '').replace(/\s+/g, ' ').trim();

  let contentHtml = '';
  const entryMatch = html.match(/<div[^>]+class="[^"]*(?:entry-content|post-content|article-content)[^"]*"[^>]*>([\s\S]*?)(?:<\/article>|<footer|<div[^>]+class="[^"]*(?:post-navigation|comments-area|related|sharedaddy))/i);
  if (entryMatch && entryMatch[1]) {
    contentHtml = entryMatch[1];
  } else {
    const artMatch = html.match(/<article[^>]*>([\s\S]*?)<\/article>/i);
    contentHtml = (artMatch && artMatch[1]) || html;
  }

  return {
    title: title,
    text: htmlToCleanKbText_(contentHtml),
    images: extractArticleImages_(contentHtml, url),
    url: url
  };
}

function upsertKbArticles_(articles) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(KB_SHEET_NAME);
  if (!sheet || sheet.getLastRow() === 0) {
    setupKnowledgeBaseSheet();
    sheet = ss.getSheetByName(KB_SHEET_NAME);
  } else {
    ensureKbExtraColumns_(sheet);
  }

  const lastRow = sheet.getLastRow();
  const existingByUrl = {};
  const existingByTitle = {};

  if (lastRow >= 2) {
    const existingData = sheet.getRange(2, 1, lastRow - 1, 7).getValues();
    for (let i = 0; i < existingData.length; i++) {
      const rowNum = i + 2;
      const urlKey = normalizeSourceUrl_(existingData[i][6]);
      const titleKey = normalizeKbText_(existingData[i][1]);
      if (urlKey) existingByUrl[urlKey] = { rowNum: rowNum, row: existingData[i] };
      if (titleKey) existingByTitle[titleKey] = { rowNum: rowNum, row: existingData[i] };
    }
  }

  const rowsToAppend = [];
  let added = 0;
  let updated = 0;

  for (let i = 0; i < articles.length; i++) {
    const art = articles[i];
    if (!art || !art.title || !art.text || art.text.length < 40) continue;
    if (shouldSkipImportedTitle_(art.title)) continue;

    const urlKey = normalizeSourceUrl_(art.url);
    const titleKey = normalizeKbText_(art.title);
    const gen = detectHeroGenFromTitle_(art.title);
    const imgText = (art.images || []).join('\n');
    const existing = (urlKey && existingByUrl[urlKey]) || existingByTitle[titleKey];

    if (existing) {
      // Обновляем контент, поколение и картинки, сохраняя твои ручные настройки в столбцах A и C
      const oldStatus = existing.row[0] || 'Да';
      const oldKeywords = String(existing.row[2] || '').trim() || generateKbKeywords_(art.title);
      sheet.getRange(existing.rowNum, 1, 1, 7).setValues([[
        oldStatus,
        art.title,
        oldKeywords,
        gen,
        art.text,
        imgText || existing.row[5] || '',
        art.url || existing.row[6] || ''
      ]]);
      updated++;
    } else {
      rowsToAppend.push([
        'Да',
        art.title,
        generateKbKeywords_(art.title),
        gen,
        art.text,
        imgText,
        art.url || ''
      ]);
      added++;
    }
  }

  if (rowsToAppend.length > 0) {
    const startRow = sheet.getLastRow() + 1;
    sheet.getRange(startRow, 1, rowsToAppend.length, 7)
      .setValues(rowsToAppend)
      .setWrap(true)
      .setVerticalAlignment('top');
  }

  clearKnowledgeBaseCache();
  return { added: added, updated: updated };
}

/**
 * Полный автоимпорт всех статей, страниц и картинок с belayamgla.ru в лист «База знаний».
 * Повторный запуск обновляет статьи с сайта и не трогает твои ручные записи.
 */
function importAllFromBelayaMgla() {
  const ui = SpreadsheetApp.getUi();
  const base = 'https://belayamgla.ru';
  const articles = [];

  // 1. Основной быстрый способ — WordPress REST API (забирает весь сайт за 2–4 секунды)
  const wpPosts = fetchWpRestCollection_(base + '/wp-json/wp/v2/posts');
  const wpPages = fetchWpRestCollection_(base + '/wp-json/wp/v2/pages');

  if (wpPosts !== null || wpPages !== null) {
    const combined = (wpPosts || []).concat(wpPages || []);
    for (let i = 0; i < combined.length; i++) {
      const item = combined[i];
      const rawTitle = (item.title && item.title.rendered) || '';
      const rawHtml = (item.content && item.content.rendered) || '';
      const title = decodeHtmlEntities_(rawTitle.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
      const link = String(item.link || '').trim();
      const text = htmlToCleanKbText_(rawHtml);
      const images = extractArticleImages_(rawHtml, link || base);

      articles.push({ title: title, text: text, images: images, url: link });
    }
  } else {
    // 2. Резервный способ — обход карты сайта / страниц архива, если wp-json закрыт
    const urls = [];
    const seenUrls = {};
    const startMs = Date.now();

    for (let p = 1; p <= 8; p++) {
      const pageUrl = p === 1 ? (base + '/') : (base + '/page/' + p + '/');
      const resp = UrlFetchApp.fetch(pageUrl, {
        method: 'get',
        muteHttpExceptions: true,
        headers: { 'User-Agent': 'Mozilla/5.0' }
      });
      if (resp.getResponseCode() !== 200) break;
      const html = resp.getContentText() || '';
      const linkMatches = html.match(/href="(https?:\/\/belayamgla\.ru\/[^"#?]+\/?)"/gi) || [];
      for (let k = 0; k < linkMatches.length; k++) {
        const u = linkMatches[k].replace(/^href="|"$|/gi, '').replace(/^href="/i, '').replace(/"$/, '');
        const low = u.toLowerCase();
        if (
          low === base || low === base + '/' ||
          low.indexOf('/category/') !== -1 || low.indexOf('/tag/') !== -1 ||
          low.indexOf('/page/') !== -1 || low.indexOf('/author/') !== -1 ||
          low.indexOf('/wp-') !== -1 || low.indexOf('/feed') !== -1
        ) continue;
        const normU = normalizeSourceUrl_(u);
        if (!seenUrls[normU]) {
          seenUrls[normU] = true;
          urls.push(u);
        }
      }
    }

    for (let i = 0; i < urls.length; i++) {
      if (Date.now() - startMs > 270000) break; // Защита от лимита 6 минут Apps Script
      try {
        articles.push(fetchSingleHtmlArticle_(urls[i]));
      } catch (e) {}
    }
  }

  if (articles.length === 0) {
    ui.alert('Не удалось получить статьи с belayamgla.ru. Попробуйте добавить статью вручную по ссылке.');
    return;
  }

  const stats = upsertKbArticles_(articles);
  ui.alert(
    'Импорт с belayamgla.ru завершён!\n\n' +
    '• Добавлено новых статей: ' + stats.added + '\n' +
    '• Обновлено существующих: ' + stats.updated + '\n\n' +
    'Кэш Базы знаний очищен — Искра уже видит новые данные и картинки.'
  );
}

/**
 * Точечный импорт или обновление одной конкретной статьи по ссылке.
 */
function importSingleArticleByUrlPrompt() {
  const ui = SpreadsheetApp.getUi();
  const res = ui.prompt(
    'Импорт статьи в «Базу знаний»',
    'Вставьте полную ссылку на страницу (например, с belayamgla.ru):',
    ui.ButtonSet.OK_CANCEL
  );
  if (res.getSelectedButton() !== ui.Button.OK) return;

  const url = String(res.getResponseText() || '').trim();
  if (url.indexOf('http') !== 0) {
    ui.alert('Ссылка должна начинаться с http:// или https://');
    return;
  }

  try {
    const art = fetchSingleHtmlArticle_(url);
    const stats = upsertKbArticles_([art]);
    ui.alert(
      'Готово!\n\n' +
      'Статья: «' + art.title + '»\n' +
      'Найдено картинок: ' + (art.images ? art.images.length : 0) + '\n' +
      'Статус: ' + (stats.added ? 'добавлена новая строка' : 'обновлена существующая строка')
    );
  } catch (err) {
    ui.alert('Ошибка загрузки страницы: ' + err.message);
  }
}

/**
 * Автоматически записывает на лист «Пробелы ИИ» вопросы, по которым Искра честно сказала,
 * что точных цифр пока нет в базе — чтобы ты знал, какую справку добавить следующей.
 */
function logAiKnowledgeGap_(userNick, question, reply) {
  try {
    const normReply = String(reply || '').toLowerCase();
    const isGap = normReply.indexOf('пока нет в базе') !== -1 ||
                  normReply.indexOf('добавить эту справку') !== -1 ||
                  normReply.indexOf('нет точных данных') !== -1;
    if (!isGap) return false;

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = ss.getSheetByName(KB_GAPS_SHEET_NAME);
    if (!sheet) {
      sheet = ss.insertSheet(KB_GAPS_SHEET_NAME);
      sheet.getRange(1, 1, 1, 5).setValues([['Время (МСК)', 'Игрок', 'Вопрос игрока', 'Статус', 'Ответ Искры (фрагмент)']]);
      sheet.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#1e293b').setFontColor('#fbbf24');
      sheet.setFrozenRows(1);
      sheet.setColumnWidth(1, 150);
      sheet.setColumnWidth(2, 160);
      sheet.setColumnWidth(3, 420);
      sheet.setColumnWidth(4, 130);
      sheet.setColumnWidth(5, 380);
    } else if (!String(sheet.getRange(1, 5).getValue() || '').trim()) {
      sheet.getRange(1, 5).setValue('Ответ Искры (фрагмент)').setFontWeight('bold').setBackground('#1e293b').setFontColor('#fbbf24');
      sheet.setColumnWidth(5, 380);
    }

    const timeStr = Utilities.formatDate(new Date(), 'Europe/Moscow', 'dd.MM.yyyy HH:mm:ss');
    const shortReply = String(reply || '').replace(/\s+/g, ' ').trim().slice(0, 260);
    sheet.appendRow([timeStr, String(userNick || 'Неизвестный'), String(question || ''), 'Добавить в базу', shortReply]);
    return true;
  } catch (e) {
    return false;
  }
}