(function () {
  'use strict';
  const C = MenuCore, STORAGE_KEY = 'private-menu-v1';
  const $ = id => document.getElementById(id);
  const e = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
  const labels = { tastes: '口味', methods: '做法', scenes: '场景' };
  const meals = { breakfast: '早餐', lunch: '午餐', dinner: '晚餐' };
  const nutrientLabels = { calories: ['热量', 'kcal'], protein: ['蛋白质', 'g'], fat: ['脂肪', 'g'], carbs: ['碳水', 'g'], fiber: ['膳食纤维', 'g'], sodium: ['钠', 'mg'] };
  const colors = ['#f3e8dc', '#e8eedf', '#f2e7dc', '#f1e1d9', '#e5ece7', '#f2e9d9'];
  let state, view = 'discover', weekStart = C.monday(), activeDetail = null, editorId = null, pendingImport = null;
  let saveTimer, searchTimer, drawing = false, lastFocus;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    state = stored ? C.applyCatalogUpdates(C.normalizeState(JSON.parse(stored)), MenuSeed) : C.defaultState(MenuSeed);
  } catch (error) {
    state = C.defaultState(MenuSeed);
    try { const old = localStorage.getItem(STORAGE_KEY); if (old) localStorage.setItem(`${STORAGE_KEY}-recovery-${Date.now()}`, old); } catch {}
    storageWarning('已有本地数据无法读取，已尝试保留恢复副本，当前使用内置菜谱。可导入之前的备份恢复。');
  }
  function storageWarning(message) { $('storageWarning').textContent = message; $('storageWarning').hidden = false; }
  function save() {
    clearTimeout(saveTimer);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); document.querySelector('.local-badge').innerHTML = '<i></i> 已自动保存'; }
    catch { storageWarning('当前浏览器无法保存或存储空间不足。修改仍在本页有效，请及时导出备份。'); document.querySelector('.local-badge').textContent = '尚未保存'; }
  }
  function queueSave() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 200); }
  window.addEventListener('pagehide', save);
  function toast(message) { const el = $('toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 3500); }
  const button = (action, text, attrs = '', classes = '') => `<button type="button" class="button ${classes}" data-action="${action}" ${attrs}>${text}</button>`;
  const icon = (action, text, attrs = '', on = false) => `<button type="button" class="icon-button ${on ? 'on' : ''}" data-action="${action}" ${attrs}>${text}</button>`;
  const idAttr = id => `data-id="${e(id)}"`;
  function photoImage(d, classes = '') { return d.image ? `<img class="${classes}" src="${e(d.image)}" alt="${e(d.name)}参考图" data-dish-photo="true" loading="lazy" decoding="async" referrerpolicy="no-referrer">` : ''; }
  function photoCredit(d, compact = false) {
    const c = d.imageCredit;
    if (!d.image || !c) return '';
    if (compact) return `<a class="photo-credit" href="${e(c.source)}" target="_blank" rel="noopener noreferrer" title="图片：${e(c.author)} · ${e(c.license)}；详情内有完整署名与许可">${e(c.author.length > 18 ? c.author.slice(0, 18) + '…' : c.author)} · ${e(c.license)} ↗</a>`;
    return `<div class="photo-attribution"><p>图片：${e(c.author)} · <a href="${e(c.source)}" target="_blank" rel="noopener noreferrer">原图与来源</a> · <a href="${e(c.licenseUrl)}" target="_blank" rel="noopener noreferrer">${e(c.license)}</a></p><p>菜品参考照片，实际食材、做法及摆盘以本页配方为准。${e(c.changes)}</p></div>`;
  }
  document.addEventListener('error', event => {
    const img = event.target;
    if (!img?.dataset?.dishPhoto) return;
    img.hidden = true;
    const frame = img.closest('.dish-visual, .detail-photo');
    frame?.classList.add('photo-failed');
    const caption = frame?.querySelector('.visual-caption');
    if (caption) caption.textContent = '图标示意';
  }, true);
  function empty(iconText, title, message, action = '') { return `<div class="empty-state"><span aria-hidden="true">${iconText}</span><h3>${e(title)}</h3><p>${e(message)}</p>${action}</div>`; }
  function dishById(id) { return state.dishes.find(d => d.id === id); }
  function selectedDishes() { return state.meal.ids.map(dishById).filter(Boolean); }
  function entries(ids, p, portions) { return C.mealEntries(ids.map(dishById).filter(Boolean), p, portions); }
  function getMealPortions() { return C.planPortions(selectedDishes(), state.meal.people, state.meal.portions); }
  function getMealTotal() { return C.aggregate(entries(state.meal.ids, state.meal.people, state.meal.portions)); }
  function getWeekEntries() { return Object.entries(state.week).filter(([k]) => k.slice(0, 10) >= weekStart && k.slice(0, 10) <= C.addDays(weekStart, 6)).flatMap(([, slot]) => entries(slot.ids, slot.people, slot.portions)); }
  function nutritionGrid(values, missing = {}, divisor = 1, all = false) {
    return `<div class="nutrition-grid">${(all ? C.NUTRIENTS : C.NUTRIENTS.slice(0, 4)).map(k => `<div><strong>${values[k] == null || missing[k] ? '—' : C.round(values[k] / divisor)}</strong><span>${nutrientLabels[k][0]} · ${nutrientLabels[k][1]}</span></div>`).join('')}</div>`;
  }
  function nutritionNote(total) { const missing = Object.values(total.missing).some(Boolean); return `<p class="nutrition-note">${missing ? '部分营养信息缺失，对应汇总显示“—”。' : '营养按实际制作份量汇总，再按人数均分。'}内置营养为未核验的示例粗估，可在菜谱中修订。采购取整的余量不计入本餐营养和成本。</p>`; }
  function portionControls(d, portion, scope = 'meal') {
    return `<div class="portion-controls"><label>份量<select data-portion="mode" data-scope="${scope}" ${idAttr(d.id)} aria-label="${e(d.name)}份量">${[['auto', '标准（推荐量）'], ['small', '小份（推荐量约 75%）'], ['large', '大份（推荐量约 125%）'], ['manual', '自定义（固定用量）']].map(([value, label]) => `<option value="${value}" ${portion.mode === value ? 'selected' : ''}>${label}</option>`).join('')}</select></label><label>制作<input type="number" min="0.01" max="100" step="any" value="${portion.scale}" data-portion="scale" data-scope="${scope}" ${idAttr(d.id)} aria-label="${e(d.name)}制作几道原配方">道原配方</label><label class="portion-lock"><input type="checkbox" data-portion="locked" data-scope="${scope}" ${idAttr(d.id)} ${portion.locked ? 'checked' : ''}>固定用量</label></div>`;
  }
  function portionIngredients(d, portion) {
    return `<details class="meal-ingredients"><summary>查看本餐食材用量 · 原配方 ${d.servings} 份</summary><ul>${d.ingredients.map(i => `<li>${e(i.name)}：${i.amount === null ? '用量待定' : `${C.round(i.amount * portion.scale)} ${e(i.unit)}`}</li>`).join('')}</ul></details>`;
  }
  function updatePortion(raw, dishes, diners, target) {
    const portions = C.planPortions(dishes, diners, raw), prior = portions[target.dataset.id];
    if (!prior) return portions;
    const kind = target.dataset.portion;
    if (kind === 'scale') {
      const scale = C.num(target.value, null, 100);
      if (scale === null || scale < .01 || !target.checkValidity()) { target.value = prior.scale; toast('制作量需为 0.01–100 道原配方'); return portions; }
      portions[target.dataset.id] = { mode: 'manual', scale, locked: true };
    } else if (kind === 'mode') {
      portions[target.dataset.id] = { mode: target.value, scale: prior.scale, locked: target.value === 'manual' };
    } else if (kind === 'locked') {
      portions[target.dataset.id] = { ...prior, mode: !target.checked && prior.mode === 'manual' ? 'auto' : prior.mode, locked: target.checked };
    }
    return C.planPortions(dishes, diners, portions);
  }
  function renderStats() { $('heroStats').innerHTML = `<span><strong>${state.dishes.length}</strong> 道日常菜</span><span><strong>${state.favorites.length}</strong> 道收藏</span><span><strong>${state.history.length}</strong> 餐好食光</span>`; $('navMealCount').textContent = state.meal.ids.length; }
  function renderFilterControls() {
    const f = state.filters;
    for (const [id, key] of Object.entries({ searchInput: 'query', includeInput: 'include', excludeInput: 'exclude', ingredientMode: 'ingredientMode', maxTime: 'maxTime', difficulty: 'difficulty', maxCalories: 'maxCalories', minProtein: 'minProtein', facetMode: 'facetMode', sortSelect: 'sort' })) $(id).value = f[key];
    $('favoritesOnly').checked = f.favoritesOnly;
    renderFilterChips();
  }
  function renderFilterChips() {
    const f = state.filters;
    const mainIngredients = [...new Set(state.dishes.flatMap(d => d.ingredients.filter(i => i.role === '主料').map(i => i.name)))].sort((a, b) => a.localeCompare(b, 'zh-CN'));
    $('mainIngredientSelect').innerHTML = '<option value="">选择主料加入条件…</option>' + mainIngredients.map(name => `<option value="${e(name)}">${e(name)}</option>`).join('');
    $('categoryFilters').innerHTML = `<button class="chip ${!f.categories.length ? 'active' : ''}" data-action="category" data-value="" aria-pressed="${!f.categories.length}">全部菜品</button>` + C.TYPES.map(type => `<button class="chip ${f.categories.includes(type) ? 'active' : ''}" data-action="category" data-value="${e(type)}" aria-pressed="${f.categories.includes(type)}">${e(type)}</button>`).join('');
    $('facetFilters').innerHTML = C.FACETS.map(k => `<div class="facet-row"><span class="facet-label">${labels[k]}</span><div class="chip-row" role="group" aria-label="${labels[k]}">${[...new Set([...state.dishes.flatMap(d => d[k]), ...f[k]])].map(v => `<button class="chip ${f[k].includes(v) ? 'active' : ''}" data-action="facet" data-key="${k}" data-value="${e(v)}" aria-pressed="${f[k].includes(v)}">${e(v)}</button>`).join('')}</div></div>`).join('');
    $('savedFilters').innerHTML = state.savedFilters.map(s => `<span class="saved-filter"><button data-action="load-filter" ${idAttr(s.id)}>${e(s.name)}</button><button data-action="delete-filter" ${idAttr(s.id)} aria-label="删除检索 ${e(s.name)}">×</button></span>`).join('');
  }
  function filterTokens() {
    const f = state.filters, tokens = [];
    if (f.query) tokens.push(['query', f.query, `搜索：${f.query}`]);
    for (const k of ['categories', ...C.FACETS]) f[k].forEach(v => tokens.push([k, v, `${labels[k] || '类型'}：${v}`]));
    for (const [k, label] of [['include', '包含'], ['exclude', '排除'], ['maxTime', '分钟内'], ['difficulty', '难度'], ['maxCalories', '每份热量 ≤'], ['minProtein', '每份蛋白质 ≥']]) if (f[k] !== '') tokens.push([k, String(f[k]), k === 'maxTime' ? `${f[k]} ${label}` : `${label} ${f[k]}${k === 'maxCalories' ? ' kcal' : k === 'minProtein' ? ' g' : ''}`]);
    if (f.favoritesOnly) tokens.push(['favoritesOnly', '', '只看收藏']);
    return tokens;
  }
  function renderTokens() {
    const tokens = filterTokens();
    $('activeFilters').innerHTML = tokens.map(([key, value, label]) => `<button class="filter-token" data-action="remove-filter" data-key="${key}" data-value="${e(value)}" aria-label="移除条件 ${e(label)}">${e(label)} ×</button>`).join('') + (tokens.length ? '<button class="text-button small" data-action="reset-filters">重置全部</button>' : '');
    $('filterBadge').textContent = tokens.length ? `(${tokens.length})` : '';
  }
  function renderCatalog() {
    renderStats(); renderTokens();
    const filtered = C.filterDishes(state.dishes, state.filters, state.favorites, state.reviews);
    $('resultCount').textContent = `${filtered.length} / ${state.dishes.length} 道`;
    $('resultHint').textContent = filterTokens().length ? '当前条件也会用于随机抽签与单道替换' : '每一道，都有好好吃饭的理由';
    if (!filtered.length) {
      $('dishGrid').innerHTML = empty('⌕', '暂时没有匹配的菜', '试着减少条件，或者添加一道符合口味的新菜。', button('reset-filters', '重置所有筛选', '', 'primary') + (state.filters.maxTime !== '' ? ' ' + button('remove-filter', '取消时间限制', 'data-key="maxTime"') : ''));
      return;
    }
    $('dishGrid').innerHTML = filtered.map(d => {
      const picked = state.meal.ids.includes(d.id), favorited = state.favorites.includes(d.id), rating = state.reviews[d.id]?.rating || 0;
      const color = colors[(state.dishes.indexOf(d)) % colors.length];
      const mains = d.ingredients.filter(i => i.role === '主料').slice(0, 3).map(i => i.name).join(' · ');
      return `<article class="dish-card ${picked ? 'selected' : ''}"><div class="dish-visual ${d.image ? 'has-photo' : ''}" style="--dish-bg:${color}"><span class="dish-emoji" aria-hidden="true">${e(d.emoji)}</span>${photoImage(d)}<span class="visual-caption">${d.image ? d.imageCredit ? '菜品参考图' : '菜品图片' : '图标示意'}</span>${photoCredit(d, true)}<button class="icon-button favorite ${favorited ? 'on' : ''}" data-action="favorite" ${idAttr(d.id)} aria-label="${favorited ? '取消收藏' : '收藏'}${e(d.name)}" aria-pressed="${favorited}">${favorited ? '♥' : '♡'}</button></div><div class="dish-body"><div class="dish-title-row"><button class="dish-title" data-action="detail" ${idAttr(d.id)}>${e(d.name)}</button><span class="type-badge">${e(d.category)}</span></div><p class="dish-description">${e(d.note)}</p><div class="ingredient-preview">${e(mains || d.ingredients.map(i => i.name).slice(0, 3).join(' · '))}</div><div class="dish-meta"><span>◷ ${d.prepMinutes + d.cookMinutes} 分钟</span><span>${e(d.difficulty)}</span><span>${e(d.tastes[0] || '口味未填')}</span>${rating ? `<span class="stars">★ ${rating}</span>` : ''}</div><div class="dish-bottom"><span class="nutrition-preview">${d.nutrition.calories === null ? '营养待补充' : `<strong>${d.nutrition.calories}</strong> kcal / 份 · 估算`}<br><button class="text-button small" data-action="detail" ${idAttr(d.id)}>查看详情 ↗</button></span>${button('pick', picked ? '✓ 已加入' : '＋ 加入本餐', `${idAttr(d.id)} aria-pressed="${picked}"`, picked ? 'selected' : '')}</div></div></article>`;
    }).join('');
  }
  function mealList(compact = false) {
    const dishes = selectedDishes();
    const portions = getMealPortions();
    if (!dishes.length) return `<div class="meal-empty"><span class="empty-icon" aria-hidden="true">🍽️</span>这一餐，等你来安排<br><span class="small">加入喜欢的菜，或试试随机搭配</span></div>`;
    return `<div class="${compact ? 'aside-meal-list' : ''}">${dishes.map(d => {
      const locked = state.meal.locked.includes(d.id);
      const portion = portions[d.id];
      return `<div class="meal-entry"><div class="meal-item ${locked ? 'locked' : ''}"><span aria-hidden="true">${e(d.emoji)}</span><div class="meal-item-info"><button class="text-button" data-action="detail" ${idAttr(d.id)}><strong>${e(d.name)}</strong></button><small>${e(d.category)} · 制作 ${portion.scale} 道原配方${portion.locked ? ' · 用量固定' : ''}${locked ? ' · 搭配保留' : ''}</small></div>${icon('lock', locked ? '▣' : '◇', `${idAttr(d.id)} aria-label="${locked ? '取消搭配保留' : '搭配时保留'}${e(d.name)}" aria-pressed="${locked}" title="随机搭配时保留菜品；固定用量请使用份量设置"`, locked)}${!compact ? icon('swap', '↻', `${idAttr(d.id)} aria-label="替换${e(d.name)}" ${locked ? 'disabled' : ''}`) : ''}${icon('pick', '×', `${idAttr(d.id)} aria-label="移除${e(d.name)}"`)}</div>${compact ? '' : portionControls(d, portion) + portionIngredients(d, portion)}</div>`;
    }).join('')}</div>`;
  }
  function customDrawStatus() {
    const counts = C.normalizeCustomCounts(state.draw.customCounts);
    const total = Object.values(counts).reduce((sum, n) => sum + n, 0);
    const error = state.draw.rule !== 'custom' ? '' : total < 1 ? '请至少选择 1 道菜' : total > 12 ? '每餐最多 12 道，请减少数量' : '';
    const summary = `共 ${total} 道` + (total ? ` · ${C.TYPES.filter(type => counts[type]).map(type => `${counts[type]} 道${type}`).join('、')}` : '');
    return { counts, total, error, summary };
  }
  function updateCustomDrawUI() {
    const status = customDrawStatus();
    document.querySelectorAll('.custom-draw-total').forEach(el => { el.textContent = status.error || status.summary; el.classList.toggle('invalid', !!status.error); });
    document.querySelectorAll('[data-action="draw"]').forEach(el => { el.disabled = drawing || !!status.error; });
  }
  function setCustomDrawCount(target, commit = false) {
    const category = target.dataset.category;
    if (!C.TYPES.includes(category) || drawing) return;
    state.draw.customCounts = C.normalizeCustomCounts({ ...state.draw.customCounts, [category]: target.value });
    const count = state.draw.customCounts[category];
    if (commit || (target.value !== '' && Number(target.value) !== count)) target.value = count;
    document.querySelectorAll('[data-setting="draw-custom"]').forEach(el => { if (el !== target && el.dataset.category === category) el.value = count; });
    updateCustomDrawUI();
    if (commit) save(); else queueSave();
  }
  function drawPanel() {
    const d = state.draw, status = customDrawStatus();
    const customControls = d.rule === 'custom' ? `
      <div class="custom-draw-grid" role="group" aria-label="自定义各类菜品数量">${C.TYPES.map(type => `<label>${type}<input data-setting="draw-custom" data-category="${type}" type="number" min="0" max="12" step="1" value="${status.counts[type]}" aria-label="${type}数量"></label>`).join('')}</div>
      <p class="custom-draw-total ${status.error ? 'invalid' : ''}" aria-live="polite">${e(status.error || status.summary)}</p>
      <p class="nutrition-note custom-draw-help">每类可设为 0，总数为 1–12 道；凉菜单独计数。</p>` : '';
    return `<div class="lottery-panel"><h4>🎲 给这一餐一点灵感</h4><div class="draw-options">
      <label class="draw-rule">搭配<select data-setting="draw-rule" aria-label="搭配规则"><option value="free" ${d.rule === 'free' ? 'selected' : ''}>自由抽选</option><option value="pair" ${d.rule === 'pair' ? 'selected' : ''}>一荤一素</option><option value="trio" ${d.rule === 'trio' ? 'selected' : ''}>两菜一汤</option><option value="full" ${d.rule === 'full' ? 'selected' : ''}>荤素汤＋主食</option><option value="custom" ${d.rule === 'custom' ? 'selected' : ''}>自定义搭配（几荤几素）</option></select></label>
      ${customControls}${d.rule === 'free' ? `<label>共 <input data-setting="draw-count" type="number" min="1" max="12" step="1" value="${d.count}" aria-label="抽选菜品总数"> 道</label>` : ''}
      <label><input type="checkbox" data-setting="draw-round" ${d.avoidRound ? 'checked' : ''}>本轮不重复</label><label>避开最近<select data-setting="draw-days">${[0, 3, 7, 14].map(n => `<option value="${n}" ${d.avoidDays === n ? 'selected' : ''}>${n ? n + ' 天吃过' : '不限制'}</option>`).join('')}</select></label>
      </div>${button('draw', drawing ? '正在搭配…' : '随机搭配一餐 ↻', drawing || status.error ? 'disabled' : '', 'orange')}
      <p class="nutrition-note spaced">遵循当前检索与避重复设置。锁定菜品会保留并计入对应类别数量，其他未锁定菜品会重新搭配。</p></div>`;
  }
  function renderAside() {
    const total = getMealTotal();
    $('mealAside').innerHTML = `<div class="panel"><div class="aside-heading"><h3>🍽 本餐搭配</h3><span>${state.meal.ids.length} 道菜</span></div><p class="aside-subtitle">把喜欢的味道，放在同一张餐桌上。</p>${mealList(true)}<div class="meal-info-line"><label for="asidePeople">用餐人数</label><input id="asidePeople" data-setting="people" type="number" min="1" max="50" step="1" value="${state.meal.people}"></div>${nutritionGrid(total.nutrition, total.missing, state.meal.people)}<p class="nutrition-note">以上按制作量均分每人 · 估算；在本餐页调整份量</p><div class="aside-actions">${button('view-meal', '查看搭配与采购清单 →', '', 'primary')}${button('draw', '🎲 随机搭配', drawing || customDrawStatus().error ? 'disabled' : '', 'mobile-draw')}</div>${drawPanel()}</div>`;
  }
  function shoppingMarkup(total, checked, prefix = '') {
    if (!total.shopping.length) return '<p class="muted small">暂无需要采购的食材。米饭不计入采购清单。</p>';
    let group = '';
    return total.shopping.map(r => {
      const head = group !== r.role ? `<h4 class="shopping-group">${e(r.role)}${r.role === '调味' ? ' · 先检查家中存量' : ''}</h4>` : ''; group = r.role;
      const key = prefix + r.key, isChecked = checked.includes(key);
      return `${head}<div class="shopping-row ${isChecked ? 'checked' : ''}"><label><input type="checkbox" data-shopping="${prefix ? 'week' : 'meal'}" data-key="${e(key)}" ${isChecked ? 'checked' : ''}><span class="shopping-name">${e(r.name)}</span></label><span title="${e(r.dishes.join('、'))}">${e(shoppingAmount(r))}</span></div>`;
    }).join('');
  }
  function renderMeal() {
    const total = getMealTotal(), countTypes = C.TYPES.map(t => [t, selectedDishes().filter(d => d.category === t).length]).filter(([, n]) => n);
    $('mealContent').innerHTML = `<div class="two-columns"><div class="panel"><div class="panel-heading"><div><h3>这一餐的菜单</h3><p>选择份量，或固定用量；搭配保留按钮仅影响随机选菜。</p></div><label class="inline-label">用餐人数<input type="number" min="1" max="50" step="1" value="${state.meal.people}" data-setting="people" aria-label="用餐人数"></label></div>${mealList()}<details class="portion-help spaced"><summary>推荐份量如何计算？</summary><p>荤菜、素菜、凉菜共同分配约每人 2 份配方份量，每道最多先按每人 1 份推荐；汤、主食分别按人数在同类菜间分摊。推荐量按 1/4 道原配方调整，最少 1/4 道。菜多时每道会相应减少，不按每人每道一整份备料。</p><p>这是备菜起点，请按饭量调整。小份 / 大份约为推荐量的 75% / 125%，按 1/4 道取值。手动输入会固定用量；取消固定后恢复推荐。固定菜品用量不会在加人或加菜时改变。</p><p>“1 道原配方”就是菜谱详情中原配方的全部食材，份数可在菜谱中查看；米饭仍不进入采购清单。</p></details><div class="meal-summary">${countTypes.map(([t, n]) => `<span class="summary-tag">${t} ${n}</span>`).join('')}</div><div class="nutrition-note">按各菜实际制作量计算。预计使用食材成本：${total.missingCost ? '已知部分 ' : ''}¥${total.cost}${total.missingCost ? `（${total.missingCost} 道待补充）` : ''}；菜品可并行制作，烹饪时间不简单相加。</div><h4 class="spaced">每人营养合计 · 估算</h4>${nutritionGrid(total.nutrition, total.missing, state.meal.people)}${nutritionNote(total)}<div class="action-row spaced">${button('record-meal', '✓ 记为吃过', state.meal.ids.length ? '' : 'disabled', 'primary')}${button('share-meal', '分享本餐', state.meal.ids.length ? '' : 'disabled')}${button('copy-meal', '复制菜单', state.meal.ids.length ? '' : 'disabled')}${button('clear-meal', '清空', state.meal.ids.length ? '' : 'disabled', 'danger')}</div>${drawPanel()}</div><div class="panel"><div class="panel-heading"><div><h3>采购清单</h3><p>按制作量合并；按件食材汇总后向上取整采购，余量可留用。</p></div>${button('copy-shopping', '复制清单', total.shopping.length ? '' : 'disabled', 'small')}</div>${shoppingMarkup(total, state.shoppingChecked)}<div class="action-row spaced">${button('clear-shopping', '重置勾选', '', 'small')}${button('export-shopping', '下载清单', total.shopping.length ? '' : 'disabled', 'small')}</div></div></div>`;
  }
  function renderWeek() {
    const today = C.dateKey();
    const total = C.aggregate(getWeekEntries());
    $('weekContent').innerHTML = `<div class="week-toolbar"><div class="action-row">${button('week-prev', '← 上一周', '', 'small')}<h3>${weekStart} — ${C.addDays(weekStart, 6)}</h3>${button('week-next', '下一周 →', '', 'small')}</div><div class="action-row">${button('week-today', '回到本周', '', 'small')}${button('copy-week', '复制周菜单', '', 'small')}${button('clear-week', '清空本周', '', 'small danger')}</div></div><div class="week-grid">${Array.from({ length: 7 }, (_, n) => {
      const date = C.addDays(weekStart, n);
      return `<div class="day-card ${date === today ? 'today' : ''}"><div class="day-head">周${'一二三四五六日'[n]}<span>${date.slice(5).replace('-', '/')}</span></div>${Object.entries(meals).map(([slot, label]) => {
        const key = `${date}_${slot}`, plan = state.week[key], dishes = plan ? plan.ids.map(dishById).filter(Boolean) : [];
        return `<div class="week-slot"><h4>${label}</h4>${dishes.length ? `<p>${dishes.map(d => `${e(d.name)} · ${C.planPortions(dishes, plan.people, plan.portions)[d.id].scale} 道`).join('<br>')}</p><span class="slot-meta">${plan.people} 人 · 已保存份量</span><div class="slot-actions"><button class="text-button" data-action="edit-slot" data-key="${key}">编辑</button><button class="text-button" data-action="load-slot" data-key="${key}">用于本餐</button></div>` : `<button class="text-button" data-action="edit-slot" data-key="${key}">＋ 安排一餐</button>`}</div>`;
      }).join('')}</div>`;
    }).join('')}</div><div class="panel week-summary"><div class="panel-heading"><div><h3>本周采购汇总</h3><p>按每餐人数与保存的制作份量计算，合并后再对按件食材取整。</p></div><div class="action-row">${button('copy-week-shopping', '复制清单', total.shopping.length ? '' : 'disabled', 'small')}${button('clear-week-shopping', '重置勾选', '', 'small')}</div></div>${shoppingMarkup(total, state.weekShoppingChecked, weekStart + '|')}</div>`;
  }
  function renderHistory() {
    if (!state.history.length) { $('historyContent').innerHTML = empty('📖', '好食光，从这一餐开始', '在本餐搭配中点“记为吃过”，记录用餐日期、人数与备注。', button('view-meal', '去安排本餐', '', 'primary')); return; }
    $('historyContent').innerHTML = [...state.history].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id)).map(h => `<article class="history-card"><div class="panel-heading"><div><h3>${e(h.title)}</h3><p>${e(h.date)} · ${h.people} 人 · ${h.dishes.length} 道</p></div><div class="action-row">${button('reuse-history', '再吃一次', idAttr(h.id), 'small')}${button('delete-history', '删除记录', idAttr(h.id), 'small danger')}</div></div><div class="history-dishes">${h.dishes.map(d => `<span>${e(d.emoji)} ${e(d.name)} · ${h.portions?.[d.id]?.scale ?? h.people / d.servings} 道原配方</span>`).join('')}</div>${h.note ? `<p class="small">${e(h.note)}</p>` : ''}<p class="nutrition-note">保留当时的配方和制作份量快照；修改或删除菜谱不会改写这条记录。</p></article>`).join('');
  }
  function renderManage() {
    const missing = state.dishes.filter(d => C.NUTRIENTS.some(k => d.nutrition[k] === null)).length;
    $('manageContent').innerHTML = `<div class="manage-intro"><div><h3>${state.dishes.length} 道菜，属于你的味道</h3><p>内置营养为未核验示例粗估；${missing} 道存在缺失项。成本为整道配方的参考预算，可自行更新。</p></div>${button('add-dish', '＋ 添加菜品', '', 'primary')}</div><div class="panel"><div class="panel-heading"><h3>菜谱管理</h3><div class="data-actions">${button('export-all', '导出完整备份', '', 'small')}${button('export-dishes', '导出菜谱', '', 'small')}${button('import', '导入 JSON', '', 'small')}${button('export-template', '下载导入示例', '', 'small')}</div></div><p class="small muted">备份包含菜谱、收藏、评分、已选菜单、周计划、记录和常用检索。恢复备份会先预览，合并菜谱会保留现有内容。</p><div class="manage-table-wrap spaced"><table class="manage-table"><thead><tr><th>菜品</th><th>类型</th><th>耗时 / 配方份数</th><th>营养来源</th><th>操作</th></tr></thead><tbody>${state.dishes.map(d => `<tr><td>${e(d.emoji)} ${e(d.name)}</td><td>${e(d.category)}</td><td>${d.prepMinutes + d.cookMinutes} 分钟 / ${d.servings} 人份</td><td>${d.nutritionSource ? e(d.nutritionSource.slice(0, 14)) + (d.nutritionSource.length > 14 ? '…' : '') : '待补充'}</td><td>${button('detail', '查看', idAttr(d.id), 'small')}${button('edit-dish', '编辑', idAttr(d.id), 'small')}${button('delete-dish', '删除', idAttr(d.id), 'small danger')}</td></tr>`).join('')}</tbody></table></div>${!state.dishes.length ? '<p class="muted spaced">菜谱为空，添加一道新菜开始吧。</p>' : ''}</div><div class="notice">无需账号，所有改动保存在当前浏览器。换设备或清理浏览器数据前，请导出完整备份。分享本餐会包含所选菜谱，不包含个人评分与备注。</div>`;
  }
  function render() { renderFilterControls(); renderCatalog(); renderAside(); if (view === 'meal') renderMeal(); if (view === 'week') renderWeek(); if (view === 'history') renderHistory(); if (view === 'manage') renderManage(); }
  function changed() { state.meal.portions = getMealPortions(); save(); render(); }
  function showView(next, scroll = true) { if (!['discover', 'meal', 'week', 'history', 'manage'].includes(next)) return; view = next; document.querySelectorAll('.view').forEach(el => { el.hidden = el.id !== `view-${view}`; }); document.querySelectorAll('.nav-button').forEach(el => { el.classList.toggle('active', el.dataset.view === view); if (el.dataset.view === view) el.setAttribute('aria-current', 'page'); else el.removeAttribute('aria-current'); }); render(); if (scroll) window.scrollTo({ top: 0, behavior: 'instant' }); }
  function openDialog(title, body, footer = '', wide = false) {
    if (!$('mainDialog').open) lastFocus = document.activeElement;
    $('dialogContent').innerHTML = `<div class="dialog-header"><h2 id="dialogTitle">${e(title)}</h2>${icon('close-dialog', '×', 'aria-label="关闭弹窗"')}</div>${body}${footer ? `<div class="dialog-footer">${footer}</div>` : ''}`;
    $('mainDialog').setAttribute('aria-labelledby', 'dialogTitle'); $('mainDialog').style.maxWidth = wide ? '900px' : '760px';
    if (!$('mainDialog').open) $('mainDialog').showModal();
    $('mainDialog').scrollTop = 0;
    const first = $('dialogContent').querySelector('[autofocus]') || $('dialogContent').querySelector('button'); first?.focus();
  }
  function closeDialog() { $('mainDialog').close(); activeDetail = null; editorId = null; pendingImport = null; lastFocus?.focus(); }
  function confirmAction(title, message, action) {
    openDialog(title, `<div class="confirm-body"><p>${e(message)}</p></div>`, button('close-dialog', '取消') + '<button class="button danger" id="confirmAction">确认</button>');
    $('confirmAction').onclick = () => { closeDialog(); action(); };
  }
  async function copy(text, message = '已复制') {
    try { await navigator.clipboard.writeText(text); toast(message); }
    catch {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; ($('mainDialog').open ? $('dialogContent') : document.body).appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove();
      if (ok) toast(message); else openDialog('复制内容', `<div class="dialog-body"><p class="small muted">浏览器未允许自动复制，请选中下方内容手动复制。</p><textarea readonly class="spaced" style="width:100%;min-height:200px">${e(text)}</textarea></div>`, button('close-dialog', '完成'));
    }
  }
  function download(name, content, type = 'application/json') { const url = URL.createObjectURL(new Blob([content], { type })); const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
  function shoppingAmount(r) {
    const usage = r.unknown ? r.amount ? `${r.amount} ${r.unit}＋部分用量待定` : '用量待定' : `${r.amount} ${r.unit}`;
    return r.purchaseAmount > r.amount ? `使用 ${usage}；建议采购${r.unknown ? '至少' : ''} ${r.purchaseAmount} ${r.unit}` : usage;
  }
  function shoppingText(total, title) { return [title, ...total.shopping.map(r => `□ ${r.name}：${shoppingAmount(r)}`), '', '按实际制作量汇总；采购取整的余量不计入本餐营养与成本。'].join('\n'); }
  function mealText() { const portions = getMealPortions(); return [`🍽 今天的菜单 · ${state.meal.people} 人`, ...selectedDishes().map((d, index) => `${index + 1}. ${d.name}（${d.category}）· 制作 ${portions[d.id].scale} 道原配方`), '', '按实际制作量备料；1 道原配方为菜谱原有的全部食材。'].join('\n'); }
  function showDetail(id) {
    const d = dishById(id); if (!d) return;
    activeDetail = id;
    const review = state.reviews[id] || { rating: 0, note: '' };
    openDialog(d.name, `<div class="dialog-body"><div class="detail-intro"><div class="detail-photo"><span class="detail-emoji" aria-hidden="true">${e(d.emoji)}</span>${photoImage(d, 'detail-image')}</div><div><p>${e(d.note)}</p><div class="detail-tags">${[d.category, d.difficulty, ...d.tastes, ...d.methods, ...d.scenes, ...d.tags].map(t => `<span>${e(t)}</span>`).join('')}</div><p class="small spaced">准备 ${d.prepMinutes} 分钟 · 烹饪 ${d.cookMinutes} 分钟 · 原配方 ${d.servings} 人份<br>参考食材成本：${d.cost === null ? '待补充' : '¥' + d.cost + ' / 整道配方'} · 厨具：${e(d.tools.join('、') || '待补充')}</p></div></div>${photoCredit(d)}<div class="detail-section"><div class="panel-heading"><h3>食材与用量</h3><label class="inline-label">查看<input id="detailPeople" type="number" min="1" max="50" step="1" value="${state.meal.people}" aria-label="查看食材份数">人份</label></div><div id="detailIngredients"></div><p class="form-hint">本处仅预览单道配方；加入本餐后按合餐推荐份量计算，可在本餐页调整或固定用量。</p></div><div class="detail-section"><h3>做法步骤</h3>${d.steps.length ? `<ol class="step-list">${d.steps.map(s => `<li>${e(s)}</li>`).join('')}</ol>` : '<p class="small muted">做法待补充</p>'}</div><div class="detail-section"><h3>每份营养 · 1 / ${d.servings} 道配方</h3>${nutritionGrid(d.nutrition, {}, 1, true)}<p class="nutrition-note">来源：${e(d.nutritionSource || '待补充')}。数值随食材品牌、用量和烹饪方式变化。</p></div><div class="detail-section"><h3>替换建议与过敏原</h3><p class="small">${e(d.substitutions || '暂无替换建议')}</p><div class="notice ${d.allergens.length ? 'warning' : ''}">已记录过敏原：${e(d.allergens.join('、') || '未记录')}。复合调味料请结合实际品牌核对，未记录不代表不含。</div></div><div class="detail-section"><h3>我的评分与备注</h3><div class="rating-row" id="ratingRow">${[1, 2, 3, 4, 5].map(n => `<button type="button" class="rating-star ${n <= review.rating ? 'on' : ''}" data-action="rate" data-value="${n}" ${idAttr(id)} aria-label="评 ${n} 星" aria-pressed="${n === review.rating}">★</button>`).join('')}<button type="button" class="text-button small" data-action="rate" data-value="0" ${idAttr(id)}>清除</button></div><textarea id="reviewNote" maxlength="2000" placeholder="记录自己的口味调整、下次想尝试的做法…" style="width:100%">${e(review.note)}</textarea><div class="action-row spaced">${button('save-review', '保存备注', idAttr(id), 'small')}${button('record-dish', '记为吃过', idAttr(id), 'small')}</div></div></div>`, button('edit-dish', '编辑菜谱', idAttr(id)) + button('favorite', state.favorites.includes(id) ? '♥ 已收藏' : '♡ 收藏', idAttr(id)) + button('pick-detail', state.meal.ids.includes(id) ? '✓ 已在本餐' : '＋ 加入本餐', idAttr(id), 'primary'));
    renderDetailIngredients(d, state.meal.people);
    $('detailPeople').onchange = () => { const p = C.people($('detailPeople').value); $('detailPeople').value = p; renderDetailIngredients(d, p); };
  }
  function renderDetailIngredients(d, p) { $('detailIngredients').innerHTML = `<table class="ingredient-table"><tbody>${d.ingredients.map(i => `<tr><td>${e(i.name)}</td><td>${e(i.role)}</td><td>${i.amount === null ? '用量待定' : `${C.round(i.amount * p / d.servings)} ${e(i.unit)}`}</td></tr>`).join('')}</tbody></table>`; }
  function ingredientEditorRow(r = { name: '', amount: '', unit: 'g', role: '主料' }) {
    return `<div class="editor-row ingredient-editor"><input class="ing-name" aria-label="食材名称" placeholder="名称" value="${e(r.name)}" maxlength="80" required><input class="ing-amount" aria-label="食材用量" type="number" min="0" max="1000000" step="0.1" placeholder="待定" value="${r.amount ?? ''}"><input class="ing-unit" aria-label="食材单位" placeholder="g" value="${e(r.unit)}" required maxlength="20"><select class="ing-role" aria-label="食材类型">${['主料', '辅料', '调味'].map(v => `<option ${r.role === v ? 'selected' : ''}>${v}</option>`).join('')}</select>${icon('remove-ingredient', '×', 'aria-label="删除这项食材"')}</div>`;
  }
  function showEditor(id = null) {
    const found = id ? dishById(id) : null;
    const d = found || { id: '', name: '', category: '荤菜', emoji: '🍽️', note: '', image: '', servings: 2, prepMinutes: 5, cookMinutes: 10, difficulty: '简单', cost: null, ingredients: [{ name: '', amount: null, unit: 'g', role: '主料' }], steps: [], tastes: ['不辣'], methods: [], scenes: [], tags: [], tools: [], allergens: [], substitutions: '', nutrition: {}, nutritionSource: '' };
    editorId = found?.id || null;
    const field = (label, name, val, attrs = '', full = false) => `<label class="${full ? 'full' : ''}">${label}<input name="${name}" value="${e(val ?? '')}" ${attrs}></label>`;
    openDialog(found ? `编辑 · ${d.name}` : '添加一道拿手菜', `<form id="dishForm"><div class="dialog-body"><div id="editorError" role="alert" class="input-error"></div><div class="form-fields">${field('菜名 *', 'name', d.name, 'required maxlength="80" autofocus')}<label>菜品类型 *<select name="category">${C.TYPES.map(t => `<option ${t === d.category ? 'selected' : ''}>${t}</option>`).join('')}</select></label>${field('代表图标', 'emoji', d.emoji, 'maxlength="12"')}${field('原配方份数 *', 'servings', d.servings, 'type="number" min="1" max="50" step="1" required')}${field('准备时间 · 分钟 *', 'prepMinutes', d.prepMinutes, 'type="number" min="0" max="10080" step="1" required')}${field('烹饪时间 · 分钟 *', 'cookMinutes', d.cookMinutes, 'type="number" min="0" max="10080" step="1" required')}<label>难度<select name="difficulty">${['简单', '适中', '进阶'].map(v => `<option ${d.difficulty === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>${field('整道配方成本 · 元', 'cost', d.cost, 'type="number" min="0" max="1000000" step="0.1" placeholder="待补充"')}${field('一句话介绍', 'note', d.note, 'maxlength="2000"', true)}<label class="full">图片链接<input name="image" id="editorImage" value="${e(d.image)}" placeholder="https://… 或选择下方本地图片"><span class="form-hint">可选上传 PNG / JPEG / WebP；自动压缩后保存在本地备份中。</span><input type="file" id="editorImageFile" accept="image/png,image/jpeg,image/webp"><span id="imageStatus" class="form-hint"></span></label><h3 class="form-section-title">食材与用量 · 整道配方</h3><div class="full"><div class="editor-row editor-labels"><span>名称 *</span><span>用量</span><span>单位 *</span><span>类型</span><span></span></div><div id="ingredientRows">${d.ingredients.map(ingredientEditorRow).join('')}</div>${button('add-ingredient', '＋ 添加食材', '', 'small')}<p class="form-hint">用量留空表示待定。推荐用 g / ml / 个；不同单位不会直接相加。</p></div><label class="full">做法步骤 · 每行一步<textarea name="steps" maxlength="12000" placeholder="准备食材…\n翻炒至熟…">${e(d.steps.join('\n'))}</textarea></label><h3 class="form-section-title">分类标签 · 使用逗号分隔</h3>${[['口味', 'tastes'], ['做法', 'methods'], ['场景', 'scenes'], ['其他标签', 'tags'], ['厨具', 'tools'], ['过敏原', 'allergens']].map(([label, key]) => field(label, key, d[key].join('、'), 'maxlength="500"')).join('')}<label class="full">替换建议<textarea name="substitutions" maxlength="2000">${e(d.substitutions)}</textarea></label><h3 class="form-section-title">每份营养 · 原配方的 1 / 份数（留空为未知）</h3>${C.NUTRIENTS.map(k => field(`${nutrientLabels[k][0]} · ${nutrientLabels[k][1]}`, `n-${k}`, d.nutrition[k], 'type="number" min="0" max="1000000" step="0.1" placeholder="待补充"')).join('')}${field('营养数据来源 / 估算说明', 'nutritionSource', d.nutritionSource, 'maxlength="500" placeholder="如：具体食品包装、配方计算来源及日期"', true)}</div></div><div class="dialog-footer">${button('close-dialog', '取消')}<button type="submit" class="button primary">保存菜谱</button></div></form>`, '', true);
    $('dishForm').onsubmit = event => {
      event.preventDefault();
      const form = new FormData(event.currentTarget), value = name => form.get(name);
      try {
        if (!editorId && state.dishes.length >= 500) throw new Error('最多保存 500 道菜，请先整理菜谱。');
        const ingredientRows = [...document.querySelectorAll('.ingredient-editor')].map(row => ({ name: row.querySelector('.ing-name').value, amount: row.querySelector('.ing-amount').value === '' ? null : Number(row.querySelector('.ing-amount').value), unit: row.querySelector('.ing-unit').value, role: row.querySelector('.ing-role').value }));
        const next = C.normalizeDish({ shoppingExcluded: found?.shoppingExcluded === true, id: editorId || uid('dish'), name: value('name'), category: value('category'), emoji: value('emoji'), note: value('note'), image: value('image'), imageCredit: C.safeImage(value('image')) === found?.image ? found.imageCredit : null, servings: value('servings'), prepMinutes: value('prepMinutes'), cookMinutes: value('cookMinutes'), difficulty: value('difficulty'), cost: value('cost'), ingredients: ingredientRows, steps: String(value('steps')).split('\n').map(s => s.trim()).filter(Boolean), ...Object.fromEntries(['tastes', 'methods', 'scenes', 'tags', 'tools', 'allergens'].map(k => [k, C.split(value(k))])), substitutions: value('substitutions'), nutrition: Object.fromEntries(C.NUTRIENTS.map(k => [k, value('n-' + k)])), nutritionSource: value('nutritionSource'), createdAt: found?.createdAt || Date.now() });
        if (editorId) state.dishes[state.dishes.findIndex(x => x.id === editorId)] = next; else state.dishes.push(next);
        state.shoppingChecked = []; state.weekShoppingChecked = [];
        closeDialog(); changed(); toast('菜谱已保存');
      } catch (error) { $('editorError').textContent = error.message; $('editorError').scrollIntoView({ block: 'center' }); }
    };
    $('editorImageFile').onchange = async event => {
      const file = event.target.files[0]; if (!file) return;
      const imageInput = $('editorImage'), status = $('imageStatus');
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) { status.textContent = '请选择不超过 10 MB 的 PNG / JPEG / WebP 图片。'; event.target.value = ''; return; }
      status.textContent = '正在处理图片…';
      try {
        const bitmap = await createImageBitmap(file), scale = Math.min(1, 720 / Math.max(bitmap.width, bitmap.height));
        const canvas = document.createElement('canvas'); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale); canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height); bitmap.close();
        const data = canvas.toDataURL('image/webp', .75); if (data.length > 440000) throw new Error('压缩后图片仍较大，请换一张图片。');
        imageInput.value = data; status.textContent = '图片已就绪，保存菜谱后生效。';
      } catch (error) { status.textContent = error.message || '图片无法读取，请更换图片。'; }
    };
  }
  function showRecord(dishes = selectedDishes()) {
    if (!dishes.length) return toast('先选择几道菜');
    const snapshot = C.clone(dishes), portions = C.freezePortions(dishes, state.meal.people, getMealPortions());
    openDialog('记录好好吃的一餐', `<form id="recordForm"><div class="dialog-body"><div class="history-dishes">${dishes.map(d => `<span>${e(d.emoji)} ${e(d.name)}</span>`).join('')}</div><p class="form-hint">保存当前制作份量的快照；这里修改人数仅记录实际用餐人数，不改变制作量。</p><div class="form-fields"><label>用餐日期<input type="date" name="date" value="${C.dateKey()}" max="${C.dateKey()}" min="2000-01-01" required></label><label>用餐人数<input type="number" name="people" value="${state.meal.people}" min="1" max="50" step="1" required></label><label class="full">这一餐叫什么<input name="title" value="好好吃的一餐" maxlength="80" required></label><label class="full">用餐备注<textarea name="note" maxlength="2000" placeholder="今天的味道怎么样？"></textarea></label></div></div><div class="dialog-footer">${button('close-dialog', '取消')}<button class="button primary" type="submit">保存记录</button></div></form>`);
    $('recordForm').onsubmit = event => { event.preventDefault(); const f = new FormData(event.currentTarget); if (!C.validDate(f.get('date')) || f.get('date') > C.dateKey()) return toast('请选择有效的已用餐日期'); state.history.unshift({ id: uid('record'), date: f.get('date'), title: C.text(f.get('title'), 80), people: C.people(f.get('people')), note: C.text(f.get('note')), dishes: snapshot, portions }); state.history = state.history.slice(0, 1000); closeDialog(); changed(); toast('已记入饮食记录，抽签时会按设置避开近期菜品'); };
  }
  function showSlot(key) {
    const slot = state.week[key] || { ids: [], people: state.meal.people, portions: {} };
    let selected = new Set(slot.ids), slotPortions = C.clone(slot.portions || {});
    openDialog(`${key.slice(0, 10)} · ${meals[key.split('_')[1]]}`, `<div class="dialog-body"><div class="compact-selector"><input id="slotSearch" type="search" placeholder="搜索要安排的菜品" aria-label="搜索周计划菜品"><label class="inline-label">人数<input id="slotPeople" type="number" min="1" max="50" step="1" value="${slot.people}" aria-label="本次计划用餐人数"></label></div><div class="action-row">${button('slot-current', '使用当前本餐菜品和份量', state.meal.ids.length ? '' : 'disabled', 'small')}<span class="small muted" id="slotCount"></span></div><div class="selector-list spaced" id="slotDishList"></div><h3 class="spaced">本餐制作份量</h3><p class="form-hint">未固定的份量随人数和所选菜品重新推荐；手动修改即固定用量。</p><div id="slotPortions"></div></div>`, button('delete-slot', '清空这一餐', `data-key="${key}"`, 'danger') + '<button class="button primary" id="saveSlot">保存安排</button>');
    const selectedSlotDishes = () => [...selected].map(dishById).filter(Boolean);
    function renderSlotPortions() {
      const dishes = selectedSlotDishes();
      slotPortions = C.planPortions(dishes, $('slotPeople').value, slotPortions);
      $('slotCount').textContent = `已选 ${selected.size} 道`;
      $('slotPortions').innerHTML = dishes.map(d => `<div class="slot-portion-item"><strong>${e(d.name)}</strong><small> · 原配方 ${d.servings} 份</small>${portionControls(d, slotPortions[d.id], 'slot')}</div>`).join('') || '<p class="small muted">先选择菜品以设置份量。</p>';
    }
    function renderSlotDishes(query = '') {
      $('slotDishList').innerHTML = state.dishes.filter(d => C.matches(d, { query })).map(d => `<div class="selector-row"><label><input type="checkbox" data-slot-id="${e(d.id)}" ${selected.has(d.id) ? 'checked' : ''}>${e(d.emoji)} ${e(d.name)}</label><small>${e(d.category)} · ${d.prepMinutes + d.cookMinutes} 分钟</small></div>`).join('') || '<p class="small muted">没有匹配的菜品。</p>';
    }
    renderSlotDishes(); renderSlotPortions();
    $('slotSearch').oninput = () => renderSlotDishes($('slotSearch').value);
    $('slotDishList').onchange = event => { const id = event.target.dataset.slotId; if (!id) return; event.target.checked ? selected.add(id) : selected.delete(id); renderSlotPortions(); };
    $('slotPeople').onchange = () => { $('slotPeople').value = C.people($('slotPeople').value); renderSlotPortions(); };
    $('slotPortions').onchange = event => { const target = event.target; if (!target.dataset.portion) return; slotPortions = updatePortion(slotPortions, selectedSlotDishes(), $('slotPeople').value, target); renderSlotPortions(); };
    document.querySelector('[data-action="slot-current"]').onclick = () => { selected = new Set(state.meal.ids); slotPortions = C.clone(getMealPortions()); $('slotPeople').value = state.meal.people; renderSlotDishes($('slotSearch').value); renderSlotPortions(); };
    $('saveSlot').onclick = () => { if (selected.size) state.week[key] = { ids: [...selected], people: C.people($('slotPeople').value), portions: C.planPortions(selectedSlotDishes(), $('slotPeople').value, slotPortions) }; else delete state.week[key]; state.weekShoppingChecked = state.weekShoppingChecked.filter(k => !k.startsWith(C.monday(key.slice(0, 10)) + '|')); closeDialog(); changed(); toast('用餐人数和制作份量已保存'); };
  }
  function shareMeal() {
    if (!state.meal.ids.length) return toast('先选择几道菜');
    if (state.meal.ids.length > 50) return toast('分享链接最多包含 50 道菜，请分餐分享或复制菜单文字');
    const dishes = selectedDishes().map(d => ({ ...C.clone(d), image: C.shareImage(d.image, location.href) }));
    const hash = C.encodeShare({ v: 1, people: state.meal.people, dishes, portions: getMealPortions() });
    const url = `${location.href.split('#')[0]}#meal=${hash}`;
    if (url.length > 60000) { toast('本餐配方内容较多，请用复制菜单或导出菜谱分享'); return; }
    openDialog('分享这一餐', `<div class="dialog-body"><p class="small">链接包含 ${dishes.length} 道菜的配方及 ${state.meal.people} 人的用餐设置及逐菜制作份量，接收方打开后可预览并加入自己的本餐。个人评分与备注不会分享。</p>${location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname) ? '<div class="notice warning">当前为本地页面地址，其他设备无法直接访问。可先发布到静态网站，或复制菜单文字、导出菜谱文件发送。</div>' : ''}<label class="small">本餐分享链接<textarea readonly id="shareUrl" style="width:100%;min-height:90px">${e(url)}</textarea></label><p class="form-hint">上传到本地的图片不放入链接；接收方仍能看到完整文字配方。</p></div>`, button('close-dialog', '关闭') + '<button class="button primary" id="copyShareUrl">复制链接</button>');
    $('copyShareUrl').onclick = () => copy(url, '本餐链接已复制');
  }
  function previewSharedMeal() {
    const params = new URLSearchParams(location.hash.slice(1)), value = params.get('meal'); if (!value) return;
    try {
      const shared = C.decodeShare(value);
      openDialog('收到一份用餐灵感', `<div class="dialog-body"><p>这份菜单为 ${shared.people} 人准备：</p><div class="history-dishes">${shared.dishes.map(d => `<span>${e(d.emoji)} ${e(d.name)} · ${C.planPortions(shared.dishes, shared.people, shared.portions)[d.id].scale} 道原配方</span>`).join('')}</div><p class="small muted">加入时会保留你的现有菜谱，同 ID 不同内容会另存；本餐将替换为这份菜单。</p></div>`, button('dismiss-share', '暂时不用') + '<button class="button primary" id="acceptShare">加入我的本餐</button>');
      $('acceptShare').onclick = () => { try { const next = C.clone(state); const ids = C.mergeDishes(next, shared.dishes); next.meal = { ids, people: shared.people, locked: [], portions: C.remapPortions(shared.portions, shared.dishes.map(d => d.id), ids) }; next.shoppingChecked = []; state = next; clearShareHash(); closeDialog(); changed(); showView('meal'); toast('分享菜单已加入本餐'); } catch (error) { toast(error.message); } };
    } catch (error) { toast(error.message); clearShareHash(); }
  }
  function clearShareHash() { try { history.replaceState(null, '', location.pathname + location.search); } catch { location.hash = ''; } }
  function previewImport(raw) {
    let backup = null, dishes;
    if (raw?.version !== undefined) { backup = C.applyCatalogUpdates(C.normalizeState(raw), MenuSeed); dishes = backup.dishes; }
    else { const input = Array.isArray(raw) ? raw : raw?.dishes; if (!Array.isArray(input) || input.length > 500) throw new Error('菜谱文件需为数组或含 dishes 数组的对象（最多 500 道）'); dishes = input.map(C.normalizeDish); if (new Set(dishes.map(d => d.id)).size !== dishes.length) throw new Error('导入菜谱中存在重复 ID'); }
    pendingImport = { backup, dishes };
    openDialog('预览导入内容', `<div class="dialog-body"><div class="notice">已通过格式校验：${dishes.length} 道菜${backup ? `、${backup.history.length} 条饮食记录、${Object.keys(backup.week).length} 餐周计划` : ''}。</div><div class="history-dishes">${dishes.slice(0, 20).map(d => `<span>${e(d.name)}</span>`).join('')}${dishes.length > 20 ? '<span>…</span>' : ''}</div><p class="small">合并只导入菜谱，保留当前收藏和计划。相同 ID 且内容一致会跳过，内容不同时另存新菜。</p>${backup ? '<p class="small spaced">恢复完整备份将替换当前所有数据。建议先导出当前备份。</p><label class="checkbox-line spaced"><input id="confirmRestore" type="checkbox">我已确认用此备份替换当前数据</label>' : ''}</div>`, button('close-dialog', '取消') + button('export-all', '先导出当前备份') + (backup ? '<button class="button danger" id="restoreBackup" disabled>恢复完整备份</button>' : '') + '<button class="button primary" id="mergeImport">合并菜谱</button>');
    $('mergeImport').onclick = () => { try { const next = C.clone(state), before = next.dishes.length; C.mergeDishes(next, pendingImport.dishes); state = next; closeDialog(); changed(); toast(`已合并 ${state.dishes.length - before} 道新菜`); } catch (error) { toast(error.message); } };
    if (backup) {
      $('confirmRestore').onchange = () => { $('restoreBackup').disabled = !$('confirmRestore').checked; };
      $('restoreBackup').onclick = () => { if (!$('confirmRestore').checked) return; state = pendingImport.backup; closeDialog(); changed(); toast('完整备份已恢复'); };
    }
  }
  function saveCurrentFilter() {
    if (state.savedFilters.length >= 30) return toast('常用检索最多 30 组，请先删除不需要的条件');
    openDialog('保存常用检索', '<form id="filterForm"><div class="dialog-body"><label class="inline-label">名称<input name="name" maxlength="40" placeholder="如：工作日晚餐" required autofocus></label><p class="form-hint">保存当前筛选条件与排序，不保存抽签设置。</p></div><div class="dialog-footer"><button type="submit" class="button primary">保存条件</button></div></form>');
    $('filterForm').onsubmit = event => { event.preventDefault(); const name = C.text(new FormData(event.currentTarget).get('name'), 40); if (!name) return; state.savedFilters.push({ id: uid('filter'), name, filters: C.clone(state.filters) }); closeDialog(); changed(); toast('常用检索已保存'); };
  }
  function loadMeal(ids, p, message, portions = {}) { state.meal = { ids, people: C.people(p), locked: [], portions: C.normalizePortions(portions, ids) }; state.shoppingChecked = []; changed(); showView('meal'); toast(message); }
  function draw() {
    if (drawing) return;
    try {
      const result = C.drawMeal(state);
      drawing = true; renderAside(); if (view === 'meal') renderMeal();
      // 计算先完成，短暂反馈不改变抽选条件。
      setTimeout(() => { state.meal.ids = result.ids; state.meal.locked = state.meal.locked.filter(id => result.ids.includes(id)); state.drawn = result.drawn; state.shoppingChecked = []; drawing = false; changed(); toast(result.reset ? '本轮候选已用尽，重开一轮并完成搭配' : '这一餐，安排好了'); }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
    } catch (error) { toast(error.message); }
  }
  function resetFilters() { state.filters = C.defaultFilters(); changed(); }
  function toggleArray(array, value) { return array.includes(value) ? array.filter(x => x !== value) : [...array, value]; }
  function weekText() { return [`🍽 一周菜单 · ${weekStart} 至 ${C.addDays(weekStart, 6)}`, ...Array.from({ length: 7 }, (_, n) => { const date = C.addDays(weekStart, n); return [date, ...Object.entries(meals).map(([key, label]) => { const slot = state.week[`${date}_${key}`]; return `${label}：${slot?.ids.map(dishById).filter(Boolean).map(d => `${d.name}（${C.planPortions(slot.ids.map(dishById).filter(Boolean), slot.people, slot.portions)[d.id].scale} 道原配方）`).join('、') || '未安排'}${slot?.ids.length ? `（${slot.people} 人）` : ''}`; })].join('\n'); })].join('\n\n'); }
  document.addEventListener('click', event => {
    const nav = event.target.closest('[data-view]'); if (nav) { showView(nav.dataset.view); return; }
    const target = event.target.closest('[data-action]'); if (!target || target.disabled) return;
    const { action, id, key, value } = target.dataset;
    if (drawing && !['close-dialog', 'view-meal'].includes(action)) { toast('正在完成搭配，请稍候'); return; }
    try {
      switch (action) {
        case 'close-dialog': closeDialog(); break;
        case 'view-meal': showView('meal'); break;
        case 'detail': showDetail(id); break;
        case 'category': state.filters.categories = value ? toggleArray(state.filters.categories, value) : []; changed(); break;
        case 'facet': state.filters[key] = toggleArray(state.filters[key], value); changed(); break;
        case 'reset-filters': resetFilters(); break;
        case 'remove-filter': if (Array.isArray(state.filters[key])) state.filters[key] = state.filters[key].filter(x => x !== value); else state.filters[key] = key === 'favoritesOnly' ? false : ''; changed(); break;
        case 'favorite':
          if (!dishById(id)) break;
          state.favorites = toggleArray(state.favorites, id); changed();
          if ($('mainDialog').open && activeDetail === id) { if ($('reviewNote')) { state.reviews[id] = { rating: state.reviews[id]?.rating || 0, note: $('reviewNote').value }; save(); } showDetail(id); }
          break;
        case 'pick': case 'pick-detail': {
          if (!dishById(id)) break;
          const wasPicked = state.meal.ids.includes(id);
          state.meal.ids = toggleArray(state.meal.ids, id); state.meal.locked = state.meal.locked.filter(x => state.meal.ids.includes(x)); state.shoppingChecked = []; changed();
          if (action === 'pick-detail') { if ($('reviewNote')) state.reviews[id] = { rating: state.reviews[id]?.rating || 0, note: $('reviewNote').value }; save(); showDetail(id); }
          toast(wasPicked ? '已从本餐移除' : '已加入本餐'); break;
        }
        case 'lock': state.meal.locked = toggleArray(state.meal.locked, id); changed(); break;
        case 'swap': {
          if (state.meal.locked.includes(id)) return toast('先解锁这道菜再替换');
          const current = dishById(id); if (!current) break;
          const candidates = C.filterDishes(state.dishes, state.filters, state.favorites, state.reviews).filter(d => d.category === current.category && !state.meal.ids.includes(d.id));
          if (!candidates.length) return toast('当前筛选下没有同类型替代菜，试试放宽筛选');
          const chosen = C.shuffle(candidates)[0]; state.meal.ids = state.meal.ids.map(x => x === id ? chosen.id : x); state.shoppingChecked = []; changed(); toast(`已换成${chosen.name}`); break;
        }
        case 'draw': draw(); break;
        case 'clear-meal': confirmAction('清空本餐？', '将移除本餐所选菜品、锁定状态和采购勾选。菜谱、收藏及周计划会保留。', () => { state.meal.ids = []; state.meal.locked = []; state.shoppingChecked = []; changed(); }); break;
        case 'record-meal': showRecord(); break;
        case 'record-dish': showRecord([dishById(id)]); break;
        case 'share-meal': shareMeal(); break;
        case 'copy-meal': copy(mealText(), '菜单文字已复制'); break;
        case 'copy-shopping': copy(shoppingText(getMealTotal(), `采购清单 · ${state.meal.people} 人`), '采购清单已复制'); break;
        case 'export-shopping': download(`采购清单-${C.dateKey()}.txt`, shoppingText(getMealTotal(), `采购清单 · ${state.meal.people} 人`), 'text/plain;charset=utf-8'); break;
        case 'clear-shopping': state.shoppingChecked = []; changed(); break;
        case 'week-prev': weekStart = C.addDays(weekStart, -7); renderWeek(); break;
        case 'week-next': weekStart = C.addDays(weekStart, 7); renderWeek(); break;
        case 'week-today': weekStart = C.monday(); renderWeek(); break;
        case 'edit-slot': showSlot(key); break;
        case 'delete-slot': delete state.week[key]; state.weekShoppingChecked = state.weekShoppingChecked.filter(k => !k.startsWith(C.monday(key.slice(0, 10)) + '|')); closeDialog(); changed(); toast('这一餐已清空'); break;
        case 'load-slot': {
          const slot = state.week[key]; if (!slot) break;
          const apply = () => loadMeal([...slot.ids], slot.people, '周计划及制作份量已用于本餐', slot.portions);
          if (state.meal.ids.length) confirmAction('用计划替换本餐？', '当前本餐的菜品和锁定状态将被替换。', apply); else apply(); break;
        }
        case 'copy-week': copy(weekText(), '周菜单已复制'); break;
        case 'clear-week': confirmAction('清空本周安排？', `将移除 ${weekStart} 至 ${C.addDays(weekStart, 6)} 的早餐、午餐和晚餐安排。`, () => { for (const k of Object.keys(state.week)) if (k.slice(0, 10) >= weekStart && k.slice(0, 10) <= C.addDays(weekStart, 6)) delete state.week[k]; state.weekShoppingChecked = state.weekShoppingChecked.filter(k => !k.startsWith(weekStart + '|')); changed(); }); break;
        case 'copy-week-shopping': copy(shoppingText(C.aggregate(getWeekEntries()), `本周采购清单 · ${weekStart}`), '本周采购清单已复制'); break;
        case 'clear-week-shopping': state.weekShoppingChecked = state.weekShoppingChecked.filter(k => !k.startsWith(weekStart + '|')); changed(); break;
        case 'delete-history': confirmAction('删除这条饮食记录？', '删除后，这餐不再参与近期避重复计算。', () => { state.history = state.history.filter(h => h.id !== id); changed(); }); break;
        case 'reuse-history': {
          const h = state.history.find(h => h.id === id); if (!h) break;
          const apply = () => { const next = C.clone(state); const ids = C.mergeDishes(next, h.dishes); state = next; loadMeal(ids, h.people, '已按当时配方和份量安排本餐', C.remapPortions(h.portions, h.dishes.map(d => d.id), ids)); };
          if (state.meal.ids.length) confirmAction('再吃一次，替换本餐？', '会使用记录中的配方快照安排本餐。', apply); else apply(); break;
        }
        case 'add-dish': showEditor(); break;
        case 'edit-dish': showEditor(id); break;
        case 'delete-dish': {
          const d = dishById(id); if (!d) break;
          confirmAction(`删除${d.name}？`, '该菜会从收藏、本餐及周计划中移除。已经保存的饮食记录仍保留当时配方。', () => { C.removeDish(state, id); state.shoppingChecked = []; state.weekShoppingChecked = []; changed(); toast('菜谱已删除'); }); break;
        }
        case 'add-ingredient': if (document.querySelectorAll('.ingredient-editor').length >= 100) return toast('最多 100 项食材'); $('ingredientRows').insertAdjacentHTML('beforeend', ingredientEditorRow()); break;
        case 'remove-ingredient': if (document.querySelectorAll('.ingredient-editor').length <= 1) return toast('至少保留一项食材'); target.closest('.ingredient-editor').remove(); break;
        case 'rate': state.reviews[id] = { rating: Number(value), note: $('reviewNote')?.value || state.reviews[id]?.note || '' }; save(); renderCatalog(); if (activeDetail === id) { document.querySelectorAll('.rating-star').forEach((el, index) => { el.classList.toggle('on', index < Number(value)); el.setAttribute('aria-pressed', String(index + 1 === Number(value))); }); } break;
        case 'save-review': state.reviews[id] = { rating: state.reviews[id]?.rating || 0, note: C.text($('reviewNote').value) }; save(); toast('个人备注已保存'); break;
        case 'load-filter': { const saved = state.savedFilters.find(f => f.id === id); if (saved) { state.filters = C.clone(saved.filters); changed(); toast(`已应用“${saved.name}”`); } break; }
        case 'delete-filter': state.savedFilters = state.savedFilters.filter(f => f.id !== id); changed(); break;
        case 'export-all': download(`我的菜单-完整备份-${C.dateKey()}.json`, JSON.stringify(state, null, 2)); toast('已下载完整备份'); break;
        case 'export-dishes': download(`我的菜单-菜谱-${C.dateKey()}.json`, JSON.stringify({ dishes: state.dishes }, null, 2)); break;
        case 'export-template': download('菜谱导入示例.json', JSON.stringify({ dishes: [C.clone(MenuSeed[0])] }, null, 2)); break;
        case 'import': $('importFile').click(); break;
        case 'dismiss-share': clearShareHash(); closeDialog(); break;
        default: break;
      }
    } catch (error) { console.error(error); toast(error.message || '操作没有完成，请重试'); }
  });
  const inputMap = { searchInput: 'query', includeInput: 'include', excludeInput: 'exclude', maxCalories: 'maxCalories', minProtein: 'minProtein' };
  document.addEventListener('input', event => { if (event.target.dataset.setting === 'draw-custom') setCustomDrawCount(event.target); });
  for (const [id, key] of Object.entries(inputMap)) $(id).addEventListener('input', () => {
    state.filters[key] = ['maxCalories', 'minProtein'].includes(key) ? C.num($(id).value) ?? '' : $(id).value;
    clearTimeout(searchTimer); searchTimer = setTimeout(() => { renderCatalog(); queueSave(); }, 100);
  });
  for (const [id, key] of Object.entries({ ingredientMode: 'ingredientMode', maxTime: 'maxTime', difficulty: 'difficulty', facetMode: 'facetMode', sortSelect: 'sort', favoritesOnly: 'favoritesOnly' })) $(id).addEventListener('change', () => { state.filters[key] = id === 'favoritesOnly' ? $(id).checked : $(id).value; state.filters = C.normalizeFilters(state.filters); changed(); });
  $('toggleAdvanced').onclick = () => { const expanded = $('advancedFilters').hidden; $('advancedFilters').hidden = !expanded; $('toggleAdvanced').setAttribute('aria-expanded', String(expanded)); };
  $('mainIngredientSelect').onchange = event => {
    const ingredient = event.target.value;
    if (!ingredient) return;
    state.filters.include = [...new Set([...C.split(state.filters.include), ingredient])].join('、');
    changed();
  };
  $('saveFilter').onclick = saveCurrentFilter;
  $('sharePage').onclick = () => { if (location.protocol === 'file:' || ['localhost', '127.0.0.1'].includes(location.hostname)) { openDialog('分享页面', '<div class="dialog-body"><p class="small">当前页面运行在本地，其他设备不能直接打开此地址。将项目发布到静态网站后可分享访问链接；现在也可以在本餐中复制菜单文字或在数据管理中导出菜谱。</p></div>', button('close-dialog', '知道了')); } else copy(location.href.split('#')[0], '页面链接已复制'); };
  document.addEventListener('change', event => {
    const target = event.target;
    if (target.dataset.portion && target.dataset.scope === 'meal') {
      if (drawing) return;
      state.meal.portions = updatePortion(state.meal.portions, selectedDishes(), state.meal.people, target);
      state.shoppingChecked = []; changed(); return;
    }
    if (target.dataset.shopping) {
      const key = target.dataset.shopping === 'week' ? 'weekShoppingChecked' : 'shoppingChecked';
      state[key] = target.checked ? [...new Set([...state[key], target.dataset.key])] : state[key].filter(x => x !== target.dataset.key); save(); target.closest('.shopping-row').classList.toggle('checked', target.checked); return;
    }
    if (!target.dataset.setting || drawing) return;
    if (target.dataset.setting === 'draw-custom') { setCustomDrawCount(target, true); return; }
    switch (target.dataset.setting) {
      case 'people': state.meal.people = C.people(target.value); state.shoppingChecked = []; break;
      case 'draw-rule': state.draw.rule = target.value; break;
      case 'draw-count': state.draw.count = Math.min(12, C.people(target.value)); break;
      case 'draw-round': state.draw.avoidRound = target.checked; break;
      case 'draw-days': state.draw.avoidDays = Number(target.value); break;
      default: return;
    }
    changed();
  });
  $('importFile').onchange = async event => {
    const file = event.target.files[0]; event.target.value = ''; if (!file) return;
    if (file.size > 15 * 1024 * 1024) return toast('文件过大，请导入 15 MB 以内的 JSON 文件');
    try { previewImport(JSON.parse(await file.text())); } catch (error) { toast(`导入未修改当前数据：${error.message}`); }
  };
  $('mainDialog').addEventListener('cancel', event => { event.preventDefault(); closeDialog(); });
  $('mainDialog').addEventListener('click', event => { if (event.target === $('mainDialog')) { const bounds = $('mainDialog').getBoundingClientRect(); if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeDialog(); } });
  document.addEventListener('keydown', event => { if (event.key === '/' && !$('mainDialog').open && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { event.preventDefault(); showView('discover', false); $('searchInput').focus(); } });
  window.addEventListener('hashchange', previewSharedMeal);
  render();
  previewSharedMeal();
})();
