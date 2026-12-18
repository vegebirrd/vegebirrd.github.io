(() => {
  'use strict';

  const STORAGE_KEY = 'birdblog_practice_state_v2';
  const LEGACY_STORAGE_KEY = 'birdblog_review_state_v1';

  const appEl = document.getElementById('quiz-app');
  if (!appEl) return;

  const INDEX_URL = appEl.dataset.indexUrl || '/assets/data/quiz/index.json';
  const BASEURL = (appEl.dataset.baseurl || '').replace(/\/$/, '');

  function assetUrl(path) {
    if (!path) return '';
    if (/^https?:\/\//.test(path)) return path;
    return BASEURL + (path.startsWith('/') ? path : '/' + path);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatStemHtml(stem) {
    // Render fill-in-the-blank underscores cleanly while keeping everything HTML-escaped
    return escapeHtml(stem).replace(/_{3,}/g, '<span class="quiz-blank" aria-label="blank"></span>');
  }

  function splitSectionTitle(sec) {
    const idx = sec.indexOf(' · ');
    if (idx > 0) {
      return { kicker: sec.slice(0, idx).trim(), title: sec.slice(idx + 3).trim() };
    }
    return { kicker: '', title: sec };
  }

  // Persistent local state (auto-migrates legacy v1 state)
  function createEmptyState() {
    return {
      records: {},
      wrong: {},
      starred: {},
      lastSection: {},
      sectionPos: {},
      prefs: {
        studyMode: 'practice',
        autoNext: false,
        order: 'sequence'
      }
    };
  }

  function loadState() {
    try {
      let raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (legacyRaw) {
          const legacy = JSON.parse(legacyRaw);
          const migrated = createEmptyState();
          migrated.records = legacy.records || {};
          migrated.wrong = legacy.wrong || {};
          migrated.starred = legacy.starred || {};
          if (legacy.lastPos && typeof legacy.lastPos === 'object') {
            for (const [cid, pos] of Object.entries(legacy.lastPos)) {
              migrated.sectionPos[cid + '::all'] = Number(pos) || 0;
            }
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          return migrated;
        }
        return createEmptyState();
      }
      const parsed = JSON.parse(raw);
      return {
        records: parsed.records || {},
        wrong: parsed.wrong || {},
        starred: parsed.starred || {},
        lastSection: parsed.lastSection || {},
        sectionPos: parsed.sectionPos || {},
        prefs: {
          studyMode: parsed.prefs?.studyMode === 'recite' ? 'recite' : 'practice',
          autoNext: Boolean(parsed.prefs?.autoNext),
          order: ['sequence', 'unanswered-first', 'by-type', 'shuffle-all'].includes(parsed.prefs?.order)
            ? parsed.prefs.order
            : 'sequence'
        }
      };
    } catch {
      return createEmptyState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }

  function posKey(courseId, section) {
    return `${courseId}::${section || 'all'}`;
  }

  // Runtime caches & session state
  let courseMetaList = [];
  const courseCache = new Map();
  let autoNextTimer = null;

  function clearAutoNext() {
    if (autoNextTimer) {
      clearTimeout(autoNextTimer);
      autoNextTimer = null;
    }
  }

  const session = {
    courseId: null,
    section: 'all',        // 'all' or exact section name
    filter: 'all',         // 'all' | 'unanswered' | 'wrong' | 'starred'
    order: state.prefs.order || 'sequence', // 'sequence' | 'unanswered-first' | 'by-type' | 'shuffle-all'
    studyMode: state.prefs.studyMode || 'practice', // 'practice' | 'recite'
    qtype: 'all',
    keyword: '',
    list: [],
    index: 0,
    pendingMulti: new Set(),
    revealedStudy: false,
    redoActive: false,
    showSummary: false,
    syllabusCollapsed: false
  };

  // DOM References
  const homeView = document.getElementById('quiz-home-view');
  const studioView = document.getElementById('quiz-studio-view');
  const courseGrid = document.getElementById('quiz-course-grid');
  const stageEl = document.getElementById('quiz-stage');
  const studioLayout = document.getElementById('quiz-studio-layout');
  const syllabusEl = document.getElementById('quiz-syllabus');
  const syllabusBackdrop = document.getElementById('quiz-syllabus-backdrop');
  const syllabusSummary = document.getElementById('syllabus-summary');
  const chapterListEl = document.getElementById('quiz-chapter-list');
  const btnToggleSyllabus = document.getElementById('btn-toggle-syllabus');

  const sheetOverlay = document.getElementById('quiz-sheet-overlay');
  const sheetBackdrop = document.getElementById('quiz-sheet-backdrop');
  const sheetGrid = document.getElementById('quiz-sheet-grid');

  const studioTitle = document.getElementById('studio-title');
  const studioSub = document.getElementById('studio-sub');
  const studioCourseSelect = document.getElementById('studio-course-select');
  const metricDone = document.getElementById('metric-done');
  const metricTotal = document.getElementById('metric-total');
  const metricAcc = document.getElementById('metric-acc');
  const metricWrong = document.getElementById('metric-wrong');
  const studioWrongBadge = document.getElementById('studio-wrong-badge');

  const filterCountAll = document.getElementById('filter-count-all');
  const filterCountUnanswered = document.getElementById('filter-count-unanswered');
  const filterCountWrong = document.getElementById('filter-count-wrong');
  const filterCountStarred = document.getElementById('filter-count-starred');

  const orderSelect = document.getElementById('order-select');
  const btnReshuffle = document.getElementById('btn-reshuffle');
  const filterTypeWrap = document.getElementById('filter-type-wrap');
  const filterType = document.getElementById('filter-type');
  const filterKeyword = document.getElementById('filter-keyword');

  const scopeTitleEl = document.getElementById('scope-title');
  const scopeMetaEl = document.getElementById('scope-meta');
  const scopeBarCorrect = document.getElementById('scope-bar-correct');
  const scopeBarWrong = document.getElementById('scope-bar-wrong');
  const btnJumpUnanswered = document.getElementById('btn-jump-unanswered');

  const wbDialog = document.getElementById('wrongbook-dialog');
  const wbCourseFilter = document.getElementById('wb-course-filter');
  const wbSourceFilter = document.getElementById('wb-source-filter');
  const optIncludeAnswer = document.getElementById('opt-include-answer');
  const optIncludeMine = document.getElementById('opt-include-mine');
  const wbCountText = document.getElementById('wb-count-text');
  const wbListEl = document.getElementById('wb-list');
  const btnDrillWrong = document.getElementById('btn-drill-wrong');
  const btnClearWrong = document.getElementById('btn-clear-wrong');

  const backupDialog = document.getElementById('backup-dialog');
  const resetDialog = document.getElementById('reset-dialog');
  const resetScopeSelect = document.getElementById('reset-scope');
  const resetIncludeWrong = document.getElementById('reset-include-wrong');
  const diagramDialog = document.getElementById('diagram-dialog');
  const diagramImg = document.getElementById('diagram-img');
  const diagramTitle = document.getElementById('diagram-title');
  const toastEl = document.getElementById('quiz-toast');

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
  }

  function typeLabel(type, lang, courseMeta) {
    if (lang === 'en') {
      return { single: 'Multiple Choice', multi: 'Multi-Select', tf: 'True / False', study: 'Study Card' }[type] || 'Question';
    }
    if (type === 'multi' && courseMeta?.multiLabel) return courseMeta.multiLabel;
    return { single: '单选题', multi: '多选题', tf: '判断题', study: '自测大题' }[type] || '题目';
  }

  function questionTypeLabel(q, lang, courseMeta) {
    if (q.type === 'multi' && q.multiKind === 'indeterminate' && lang !== 'en') {
      return '不定项选择';
    }
    return typeLabel(q.type, lang, courseMeta);
  }

  const TYPE_SORT_RANK = { single: 0, multi: 1, tf: 2, study: 3 };

  function orderLabel(order) {
    return {
      sequence: '按章节顺序',
      'unanswered-first': '未做与错题优先',
      'by-type': '按题型顺序',
      'shuffle-all': '全部打乱'
    }[order] || '按章节顺序';
  }

  function formatChoiceText(q, keys) {
    if (!keys || !keys.length) return '—';
    if (q.type === 'tf') {
      return keys.map(k => (k === 'T' ? '正确 (√)' : '错误 (×)')).join('、');
    }
    if (keys[0] === 'MASTERED') return '已掌握';
    if (keys[0] === 'NEEDS_REVIEW') return '未掌握';
    return keys.join('');
  }

  function renderWrongBookOptions(q, wrongEntry, includeAns, includeMine, prefixClass) {
    if (!q.options || !q.options.length) return '';
    const wrongSet = new Set(includeMine && wrongEntry?.lastChoice ? wrongEntry.lastChoice : []);
    const rightSet = new Set(includeAns && q.answer ? q.answer : []);

    const rows = q.options.map(opt => {
      const isPicked = wrongSet.has(opt.key);
      const isRight = rightSet.has(opt.key);
      let mod = '';
      let tag = '';

      if (includeAns && includeMine) {
        if (isPicked && !isRight) {
          mod = ' is-wrong-pick';
          tag = '错选 ✗';
        } else if (isRight && isPicked) {
          mod = ' is-right-ans';
          tag = '已选 ✓';
        } else if (isRight) {
          mod = ' is-right-ans';
          tag = q.type === 'multi' && wrongSet.size > 0 ? '漏选 ✓' : '正确答案 ✓';
        }
      } else if (includeMine && isPicked) {
        mod = ' is-wrong-pick';
        tag = '错选 ✗';
      } else if (includeAns && isRight) {
        mod = ' is-right-ans';
        tag = '正确答案 ✓';
      }

      if (prefixClass === 'pdf') {
        return `
          <li class="pdf-opt${mod}">
            <span class="pdf-opt__key-cell"><span class="pdf-opt__key">${escapeHtml(opt.key)}</span></span>
            <span class="pdf-opt__text">${escapeHtml(opt.text.trim())}</span>
            ${tag ? `<span class="pdf-opt__tag">${tag}</span>` : ''}
          </li>
        `;
      }

      return `
        <li class="${prefixClass}-opt${mod}">
          <span class="${prefixClass}-opt__key">${escapeHtml(opt.key)}</span>
          <span class="${prefixClass}-opt__text">${escapeHtml(opt.text)}</span>
          ${tag ? `<span class="${prefixClass}-opt__tag">${tag}</span>` : ''}
        </li>
      `;
    }).join('');

    return `<ul class="${prefixClass}-opts">${rows}</ul>`;
  }

  function computeCourseStats(courseId, totalCount) {
    let done = 0;
    let correct = 0;
    let wrongRec = 0;
    let wrongBook = 0;
    let starred = 0;
    for (const qid in state.records) {
      const r = state.records[qid];
      if (r.courseId === courseId) {
        done++;
        if (r.status === 'correct') correct++;
        else wrongRec++;
      }
    }
    for (const qid in state.wrong) {
      if (state.wrong[qid].courseId === courseId) wrongBook++;
    }
    for (const qid in state.starred) {
      if (state.starred[qid].courseId === courseId) starred++;
    }
    const acc = done > 0 ? Math.round((correct / done) * 100) + '%' : '—';
    const pct = totalCount > 0 ? Math.min(100, Math.round((done / totalCount) * 100)) : 0;
    const correctPct = totalCount > 0 ? Math.min(100, (correct / totalCount) * 100) : 0;
    const wrongPct = totalCount > 0 ? Math.min(100 - correctPct, (wrongRec / totalCount) * 100) : 0;
    return { done, correct, wrongRec, wrong: wrongBook, starred, acc, pct, correctPct, wrongPct };
  }

  function computeListStats(questions) {
    let done = 0;
    let correct = 0;
    let wrongRec = 0;
    let wrongBook = 0;
    let starred = 0;
    for (const q of questions) {
      const r = state.records[q.id];
      if (r) {
        done++;
        if (r.status === 'correct') correct++;
        else wrongRec++;
      }
      if (state.wrong[q.id]) wrongBook++;
      if (state.starred[q.id]) starred++;
    }
    const total = questions.length;
    const remaining = Math.max(0, total - done);
    const acc = done > 0 ? Math.round((correct / done) * 100) + '%' : '—';
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const correctPct = total > 0 ? (correct / total) * 100 : 0;
    const wrongPct = total > 0 ? Math.min(100 - correctPct, (wrongRec / total) * 100) : 0;
    return { total, done, correct, wrongRec, wrong: wrongBook, starred, remaining, acc, pct, correctPct, wrongPct };
  }

  function updateGlobalWrongBadge() {
    const wrongCount = Object.keys(state.wrong).length;
    const badge = document.querySelector('[data-global-wrong-count]');
    if (badge) badge.textContent = wrongCount;
  }

  function renderCourseCards() {
    updateGlobalWrongBadge();
    if (!courseMetaList.length) {
      courseGrid.innerHTML = '<p class="quiz-loading">暂无题库。</p>';
      return;
    }
    const countLabel = document.querySelector('[data-course-count-label]');
    if (countLabel) countLabel.textContent = `共 ${courseMetaList.length} 门课程`;

    courseGrid.innerHTML = courseMetaList.map((c, idx) => {
      const st = computeCourseStats(c.id, c.total);
      const tintIdx = (idx % 4) + 1;
      const typeBadges = Object.entries(c.typeCounts || {}).map(([t, n]) => {
        const label = c.lang === 'en' ? `单选 ${n}` : `${typeLabel(t, 'zh', c)} ${n}`;
        return `<span class="quiz-tag">${escapeHtml(label)}</span>`;
      }).join('');
      const wrongTag = st.wrong > 0 ? `<span class="quiz-tag quiz-tag--red">错题 ${st.wrong}</span>` : '';

      const lastSec = state.lastSection[c.id];
      const lastIdx = state.sectionPos[posKey(c.id, lastSec || 'all')];
      let resumeHint = `${c.sectionsCount} 个章节 · 尚未开始`;
      if (st.done > 0) {
        if (lastSec && lastSec !== 'all') {
          const split = splitSectionTitle(lastSec);
          const secLabel = split.kicker ? `${split.kicker}` : split.title;
          resumeHint = `上次停在：${secLabel} 第 ${(lastIdx || 0) + 1} 题`;
        } else {
          resumeHint = `已做 ${st.pct}% · 停在第 ${(lastIdx || 0) + 1} 题`;
        }
      }

      return `
        <article class="quiz-course-card quiz-course-card--${tintIdx}">
          <div class="quiz-course-card__accent" aria-hidden="true"></div>
          <div class="quiz-course-card__top">
            <span class="quiz-course-card__num">${String(idx + 1).padStart(2, '0')}</span>
            <span class="quiz-course-card__pill">${c.sectionsCount} ${c.lang === 'en' ? '章' : '专题'} · ${c.total.toLocaleString()} 题</span>
          </div>

          <div class="quiz-course-card__body">
            <h2>${escapeHtml(c.zhTitle || c.title)}</h2>
            ${c.title && c.title !== c.zhTitle ? `<p class="quiz-course-card__zh">${escapeHtml(c.title)}</p>` : ''}
            <p class="quiz-course-card__desc">${escapeHtml(c.description)}</p>
            <div class="quiz-course-card__tags">${typeBadges}${wrongTag}</div>

            <div class="quiz-course-card__progress">
              <div class="quiz-course-card__progress-meta">
                <span>已做 <strong>${st.done}</strong> / ${c.total}</span>
                <span>正确率 <strong>${st.acc}</strong></span>
              </div>
              <div class="quiz-stacked-bar quiz-stacked-bar--card" aria-hidden="true">
                <div class="quiz-stacked-bar__correct" style="width:${st.correctPct.toFixed(2)}%"></div>
                <div class="quiz-stacked-bar__wrong" style="width:${st.wrongPct.toFixed(2)}%"></div>
              </div>
              <p class="quiz-course-card__resume">${escapeHtml(resumeHint)}</p>
            </div>
          </div>

          <button type="button" class="quiz-course-card__cta" data-start-course="${escapeHtml(c.id)}">
            <span>${st.done > 0 ? '继续做题' : '开始做题'}</span>
            <span class="quiz-course-card__arrow" aria-hidden="true">→</span>
          </button>

          <div class="quiz-course-card__foot">
            <button type="button" data-start-chapters="${escapeHtml(c.id)}">按章节</button>
            <button type="button" data-start-wrong="${escapeHtml(c.id)}">错题 (${st.wrong})</button>
            <button type="button" data-open-wrongbook="${escapeHtml(c.id)}">导出 ↓</button>
          </div>
        </article>
      `;
    }).join('');
  }

  async function loadCourseData(courseId) {
    if (courseCache.has(courseId)) return courseCache.get(courseId);
    const meta = courseMetaList.find(c => c.id === courseId);
    if (!meta) throw new Error('Unknown course: ' + courseId);
    const res = await fetch(assetUrl(meta.file));
    if (!res.ok) throw new Error('Failed to load question bank');
    const data = await res.json();
    courseCache.set(courseId, data);
    return data;
  }

  function isMobileViewport() {
    return window.matchMedia('(max-width: 1024px)').matches;
  }

  function setMobileSyllabusOpen(open) {
    syllabusEl.classList.toggle('is-open', open);
    syllabusBackdrop.hidden = !open;
    btnToggleSyllabus?.setAttribute('aria-expanded', String(open));
  }

  async function openCourse(courseId, options = {}) {
    clearAutoNext();
    homeView.hidden = true;
    studioView.hidden = false;
    stageEl.innerHTML = '<div class="quiz-card"><div class="quiz-card__inner"><p class="quiz-loading">加载中…</p></div></div>';

    try {
      const course = await loadCourseData(courseId);
      session.courseId = courseId;

      const requestedSection = options.section;
      const savedSection = state.lastSection[courseId];
      if (requestedSection && (requestedSection === 'all' || course.sections.includes(requestedSection))) {
        session.section = requestedSection;
      } else if (options.filter === 'wrong') {
        session.section = 'all';
      } else if (savedSection && (savedSection === 'all' || course.sections.includes(savedSection))) {
        session.section = savedSection;
      } else {
        session.section = 'all';
      }

      session.filter = options.filter || 'all';
      session.qtype = 'all';
      session.keyword = '';
      session.order = state.prefs.order || 'sequence';
      session.studyMode = state.prefs.studyMode || 'practice';
      session.redoActive = false;
      session.pendingMulti.clear();
      session.revealedStudy = false;
      session.showSummary = false;

      if (window.location.hash !== '#' + courseId) {
        history.replaceState(null, '', '#' + courseId);
      }

      const meta = courseMetaList.find(c => c.id === courseId);
      studioTitle.textContent = meta?.zhTitle || course.zhTitle || course.title;
      studioSub.textContent = (meta?.title && meta.title !== (meta?.zhTitle || course.zhTitle)) ? meta.title : '';
      if (studioCourseSelect) {
        studioCourseSelect.innerHTML = courseMetaList.map(c =>
          `<option value="${escapeHtml(c.id)}">${escapeHtml(c.zhTitle || c.title)} (${c.total})</option>`
        ).join('');
        studioCourseSelect.value = courseId;
      }
      filterKeyword.value = '';
      orderSelect.value = session.order;

      // Populate type filter (hide if only 1 type exists)
      const typesPresent = [...new Set(course.questions.map(q => q.type))];
      if (typesPresent.length > 1) {
        filterTypeWrap.hidden = false;
        filterType.innerHTML = '<option value="all">全部题型</option>' +
          typesPresent.map(t => {
            const cnt = course.questions.filter(q => q.type === t).length;
            return `<option value="${t}">${typeLabel(t, course.lang, course)} (${cnt})</option>`;
          }).join('');
        filterType.value = 'all';
      } else {
        filterTypeWrap.hidden = true;
        filterType.value = 'all';
      }

      syncStudyModeButtons();
      syncOrderControls();
      renderChapterSyllabus();
      rebuildList(true);

      if (options.openChapters && isMobileViewport()) {
        setMobileSyllabusOpen(true);
      } else if (isMobileViewport()) {
        setMobileSyllabusOpen(false);
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      stageEl.innerHTML = `<div class="quiz-empty"><h2>题库加载失败</h2><p>${escapeHtml(err.message)}</p><button type="button" class="quiz-btn quiz-btn--dark" id="err-go-home">返回课程列表</button></div>`;
      document.getElementById('err-go-home')?.addEventListener('click', goHome);
    }
  }

  function goHome() {
    clearAutoNext();
    session.courseId = null;
    studioView.hidden = true;
    homeView.hidden = false;
    closeAnswerSheet();
    setMobileSyllabusOpen(false);
    if (window.location.hash) {
      history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    renderCourseCards();
  }

  function syncStudyModeButtons() {
    document.querySelectorAll('[data-study-mode]').forEach(btn => {
      const active = btn.dataset.studyMode === session.studyMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function syncOrderControls() {
    orderSelect.value = session.order;
    btnReshuffle.hidden = session.order !== 'shuffle-all';
  }

  function syncFilterPills(scopeQuestions) {
    const total = scopeQuestions.length;
    let unanswered = 0;
    let wrong = 0;
    let starred = 0;
    for (const q of scopeQuestions) {
      if (!state.records[q.id]) unanswered++;
      if (state.wrong[q.id]) wrong++;
      if (state.starred[q.id]) starred++;
    }
    filterCountAll.textContent = total;
    filterCountUnanswered.textContent = unanswered;
    filterCountWrong.textContent = wrong;
    filterCountStarred.textContent = starred;

    document.querySelectorAll('.quiz-pill-tab[data-filter]').forEach(btn => {
      const active = btn.dataset.filter === session.filter;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  }

  function renderChapterSyllabus() {
    const course = courseCache.get(session.courseId);
    if (!course) return;

    const allStats = computeListStats(course.questions);
    const bySection = new Map();
    course.sections.forEach(s => bySection.set(s, []));
    course.questions.forEach(q => {
      if (!bySection.has(q.section)) bySection.set(q.section, []);
      bySection.get(q.section).push(q);
    });

    let completedChapters = 0;
    const chapterRows = course.sections.map((sec, idx) => {
      const qs = bySection.get(sec) || [];
      const st = computeListStats(qs);
      const isDoneAll = st.total > 0 && st.done === st.total;
      if (isDoneAll) completedChapters++;
      const isActive = session.section === sec;
      const { kicker, title } = splitSectionTitle(sec);

      let badgeHtml = '';
      if (st.wrong > 0) {
        badgeHtml = `<span class="quiz-ch-badge quiz-ch-badge--wrong">${st.wrong} 错</span>`;
      } else if (isDoneAll) {
        badgeHtml = `<span class="quiz-ch-badge quiz-ch-badge--done">✓</span>`;
      }

      return `
        <button type="button" class="quiz-chapter-item ${isActive ? 'is-active' : ''} ${isDoneAll ? 'is-complete' : ''}" data-select-section="${escapeHtml(sec)}">
          <div class="quiz-chapter-item__head">
            <span class="quiz-chapter-item__idx">${String(idx + 1).padStart(2, '0')}</span>
            <div class="quiz-chapter-item__titles">
              ${kicker ? `<span class="quiz-chapter-item__kicker">${escapeHtml(kicker)}</span>` : ''}
              <span class="quiz-chapter-item__name">${escapeHtml(title)}</span>
            </div>
            ${badgeHtml}
          </div>
          <div class="quiz-chapter-item__bar-row">
            <div class="quiz-stacked-bar quiz-stacked-bar--xs" aria-hidden="true">
              <div class="quiz-stacked-bar__correct" style="width:${st.correctPct.toFixed(1)}%"></div>
              <div class="quiz-stacked-bar__wrong" style="width:${st.wrongPct.toFixed(1)}%"></div>
            </div>
            <span class="quiz-chapter-item__count">${st.done}/${st.total}</span>
          </div>
        </button>
      `;
    }).join('');

    syllabusSummary.textContent = `${completedChapters} / ${course.sections.length}`;

    const allActive = session.section === 'all';
    const allComplete = allStats.total > 0 && allStats.done === allStats.total;
    const allRow = `
      <button type="button" class="quiz-chapter-item quiz-chapter-item--all ${allActive ? 'is-active' : ''} ${allComplete ? 'is-complete' : ''}" data-select-section="all">
        <div class="quiz-chapter-item__head">
          <span class="quiz-chapter-item__idx">ALL</span>
          <div class="quiz-chapter-item__titles">
            <span class="quiz-chapter-item__name">全部章节</span>
          </div>
          ${allStats.wrong > 0 ? `<span class="quiz-ch-badge quiz-ch-badge--wrong">${allStats.wrong} 错</span>` : (allComplete ? '<span class="quiz-ch-badge quiz-ch-badge--done">✓</span>' : '')}
        </div>
        <div class="quiz-chapter-item__bar-row">
          <div class="quiz-stacked-bar quiz-stacked-bar--xs" aria-hidden="true">
            <div class="quiz-stacked-bar__correct" style="width:${allStats.correctPct.toFixed(1)}%"></div>
            <div class="quiz-stacked-bar__wrong" style="width:${allStats.wrongPct.toFixed(1)}%"></div>
          </div>
          <span class="quiz-chapter-item__count">${allStats.done}/${allStats.total}</span>
        </div>
      </button>
    `;

    chapterListEl.innerHTML = allRow + '<div class="quiz-chapter-divider" aria-hidden="true"></div>' + chapterRows;
  }

  function shuffleArray(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function getScopeBaseQuestions(course) {
    let base = course.questions.slice();
    if (session.section !== 'all') {
      base = base.filter(q => q.section === session.section);
    }
    if (session.qtype !== 'all') {
      base = base.filter(q => q.type === session.qtype);
    }
    if (session.keyword.trim()) {
      const kw = session.keyword.trim().toLocaleLowerCase();
      base = base.filter(q => {
        const optText = (q.options || []).map(o => o.text).join(' ');
        return (q.num + ' ' + q.stem + ' ' + optText + ' ' + (q.explanation || '') + ' ' + q.section)
          .toLocaleLowerCase()
          .includes(kw);
      });
    }
    return base;
  }

  function rebuildList(restorePos = false) {
    clearAutoNext();
    const course = courseCache.get(session.courseId);
    if (!course) return;

    const scopeBase = getScopeBaseQuestions(course);
    syncFilterPills(scopeBase);

    let list = scopeBase.slice();
    if (session.filter === 'unanswered') {
      list = list.filter(q => !state.records[q.id]);
    } else if (session.filter === 'wrong') {
      list = list.filter(q => Boolean(state.wrong[q.id]));
    } else if (session.filter === 'starred') {
      list = list.filter(q => Boolean(state.starred[q.id]));
    }

    // Apply full-coverage ordering (never truncates questions)
    if (session.order === 'unanswered-first') {
      const rank = q => {
        const r = state.records[q.id];
        if (!r) return 0; // Unanswered first
        if (r.status === 'wrong' || state.wrong[q.id]) return 1; // Weak/wrong second
        return 2; // Mastered last
      };
      list = list.map((q, i) => ({ q, i, r: rank(q) }))
        .sort((a, b) => (a.r - b.r) || (a.i - b.i))
        .map(x => x.q);
    } else if (session.order === 'by-type') {
      list = list.map((q, i) => ({ q, i, r: TYPE_SORT_RANK[q.type] ?? 9 }))
        .sort((a, b) => (a.r - b.r) || (a.i - b.i))
        .map(x => x.q);
    } else if (session.order === 'shuffle-all') {
      list = shuffleArray(list);
    }

    session.list = list;
    session.showSummary = false;

    const canRestore = restorePos &&
      session.filter === 'all' &&
      session.order === 'sequence' &&
      session.qtype === 'all' &&
      !session.keyword.trim();

    if (canRestore) {
      const saved = state.sectionPos[posKey(session.courseId, session.section)] || 0;
      session.index = Math.min(Math.max(0, saved), Math.max(0, list.length - 1));
    } else {
      session.index = 0;
    }

    session.pendingMulti.clear();
    session.revealedStudy = false;
    session.redoActive = false;

    updateStudioMetrics();
    renderCurrentQuestion();
    if (!sheetOverlay.hidden) renderAnswerSheet();
  }

  function updateScopeRibbon() {
    const course = courseCache.get(session.courseId);
    if (!course) return;

    const scopeBase = getScopeBaseQuestions(course);
    syncFilterPills(scopeBase);

    const st = computeListStats(scopeBase);
    const scopeName = session.section === 'all' ? '全部章节' : session.section;

    scopeTitleEl.textContent = scopeName;
    scopeMetaEl.textContent = `${orderLabel(session.order)} · 已做 ${st.done} / ${st.total} (${st.pct}%)`;
    scopeBarCorrect.style.width = st.correctPct.toFixed(2) + '%';
    scopeBarWrong.style.width = st.wrongPct.toFixed(2) + '%';

    // Show "跳至首个未做" when viewing a list that contains unanswered items and current item is already answered
    const firstUnansweredIdx = session.list.findIndex(q => !state.records[q.id]);
    const showJump = firstUnansweredIdx >= 0 && firstUnansweredIdx !== session.index && !session.showSummary;
    btnJumpUnanswered.hidden = !showJump;
  }

  function updateStudioMetrics() {
    const course = courseCache.get(session.courseId);
    if (!course) return;
    const st = computeCourseStats(course.id, course.total || course.questions.length);
    metricDone.textContent = st.done;
    metricTotal.textContent = course.questions.length;
    metricAcc.textContent = st.acc;
    metricWrong.textContent = st.wrong;
    studioWrongBadge.textContent = st.wrong;

    updateScopeRibbon();
    renderChapterSyllabus();
  }

  function getQuestionState(q) {
    if (session.redoActive) return null;
    const r = state.records[q.id];
    if (!r) return null;
    return { choice: r.choice || [], isCorrect: r.status === 'correct' };
  }

  function recordAnswer(q, choiceArr, isCorrect) {
    const now = Date.now();
    const prev = state.records[q.id];
    state.records[q.id] = {
      courseId: session.courseId,
      status: isCorrect ? 'correct' : 'wrong',
      choice: choiceArr,
      wrongCount: (prev?.wrongCount || 0) + (isCorrect ? 0 : 1),
      updatedAt: now
    };
    if (!isCorrect) {
      const prevW = state.wrong[q.id];
      state.wrong[q.id] = {
        courseId: session.courseId,
        lastChoice: choiceArr,
        count: (prevW?.count || 0) + 1,
        updatedAt: now
      };
    }
    saveState();
    updateStudioMetrics();
    if (!sheetOverlay.hidden) renderAnswerSheet();
  }

  function getNextSectionName() {
    const course = courseCache.get(session.courseId);
    if (!course || session.section === 'all') return null;
    const idx = course.sections.indexOf(session.section);
    if (idx < 0 || idx >= course.sections.length - 1) return null;
    return course.sections[idx + 1];
  }

  function renderCompletionSummary() {
    const course = courseCache.get(session.courseId);
    if (!course) return;

    const st = computeListStats(session.list);
    const nextSec = getNextSectionName();
    const isChapter = session.section !== 'all';
    const scopeLabel = isChapter ? session.section : `${course.zhTitle} · 全部题目`;

    stageEl.innerHTML = `
      <div class="quiz-summary-card">
        <h2>${escapeHtml(scopeLabel)}</h2>
        <div class="quiz-summary-score">
          <div class="quiz-summary-score__num">${st.done > 0 ? Math.round((st.correct / st.done) * 100) : 0}<small>%</small></div>
          <span class="quiz-summary-score__label">正确率</span>
        </div>

        <div class="quiz-summary-grid">
          <div class="quiz-summary-metric">
            <strong>${st.total}</strong>
            <span>总题数</span>
          </div>
          <div class="quiz-summary-metric is-sage">
            <strong>${st.correct}</strong>
            <span>答对</span>
          </div>
          <div class="quiz-summary-metric is-red">
            <strong>${st.wrong}</strong>
            <span>错题</span>
          </div>
          <div class="quiz-summary-metric">
            <strong>${st.remaining}</strong>
            <span>未做</span>
          </div>
        </div>

        <div class="quiz-summary-actions">
          ${nextSec ? `<button type="button" class="quiz-btn quiz-btn--primary" id="btn-summary-next-ch">下一章：${escapeHtml(splitSectionTitle(nextSec).kicker || nextSec)} →</button>` : ''}
          ${st.wrong > 0 ? `<button type="button" class="quiz-btn quiz-btn--dark" id="btn-summary-drill-wrong">重做错题 (${st.wrong})</button>` : ''}
          ${st.remaining > 0 ? `<button type="button" class="quiz-btn quiz-btn--sage" id="btn-summary-unanswered">继续未做 (${st.remaining})</button>` : ''}
          <button type="button" class="quiz-btn quiz-btn--ghost" id="btn-summary-review">回到第一题</button>
          <button type="button" class="quiz-btn quiz-btn--ghost" id="btn-summary-export">导出错题</button>
        </div>
      </div>
    `;

    document.getElementById('btn-summary-next-ch')?.addEventListener('click', () => {
      if (nextSec) selectSection(nextSec);
    });
    document.getElementById('btn-summary-drill-wrong')?.addEventListener('click', () => {
      session.filter = 'wrong';
      rebuildList(false);
    });
    document.getElementById('btn-summary-unanswered')?.addEventListener('click', () => {
      session.filter = 'unanswered';
      rebuildList(false);
    });
    document.getElementById('btn-summary-review')?.addEventListener('click', () => {
      session.showSummary = false;
      session.index = 0;
      renderCurrentQuestion();
    });
    document.getElementById('btn-summary-export')?.addEventListener('click', () => {
      openWrongBookModal(session.courseId);
    });
  }

  function renderCurrentQuestion() {
    const course = courseCache.get(session.courseId);
    if (!course) return;

    if (session.showSummary) {
      renderCompletionSummary();
      return;
    }

    if (!session.list.length) {
      const nextSec = getNextSectionName();
      const emptyInfo = {
        wrong: {
          title: '暂无错题',
          desc: ''
        },
        starred: {
          title: '暂无收藏',
          desc: '点击题目右上角「收藏」即可添加。'
        },
        unanswered: {
          title: '已全部做完',
          desc: nextSec ? `下一章：${nextSec}` : ''
        }
      }[session.filter] || {
        title: '没有匹配题目',
        desc: '试试其他关键词或清空筛选。'
      };

      stageEl.innerHTML = `
        <div class="quiz-empty">
          <h2>${escapeHtml(emptyInfo.title)}</h2>
          ${emptyInfo.desc ? `<p>${escapeHtml(emptyInfo.desc)}</p>` : ''}
          <div class="quiz-empty__actions">
            ${session.filter === 'unanswered' && nextSec ? `<button type="button" class="quiz-btn quiz-btn--primary" id="btn-empty-next-ch">下一章 →</button>` : ''}
            <button type="button" class="quiz-btn quiz-btn--dark" id="btn-empty-reset">查看全部题目</button>
          </div>
        </div>
      `;
      document.getElementById('btn-empty-next-ch')?.addEventListener('click', () => {
        if (nextSec) selectSection(nextSec);
      });
      document.getElementById('btn-empty-reset')?.addEventListener('click', () => {
        session.filter = 'all';
        session.qtype = 'all';
        session.keyword = '';
        filterType.value = 'all';
        filterKeyword.value = '';
        rebuildList(false);
      });
      return;
    }

    const q = session.list[session.index];
    const isEn = course.lang === 'en';
    const isRecite = session.studyMode === 'recite';
    const ansState = getQuestionState(q);
    const isAnswered = Boolean(ansState);
    const isStarred = Boolean(state.starred[q.id]);
    const isInWrong = Boolean(state.wrong[q.id]);

    // Save position cleanly per section (and for 'all') when browsing canonically
    if (session.filter === 'all' && session.order === 'sequence' && session.qtype === 'all' && !session.keyword.trim()) {
      state.lastSection[session.courseId] = session.section;
      state.sectionPos[posKey(session.courseId, session.section)] = session.index;
      saveState();
    }
    updateScopeRibbon();

    // Shared context / Appendix box
    let contextHtml = '';
    if (q.context) {
      const isLong = q.context.length > 260;
      contextHtml = `
        <details class="quiz-context" ${isLong ? '' : 'open'}>
          <summary>${isEn ? 'Reference / Context' : '共用题干 / 参考资料'}</summary>
          <div class="quiz-context__body">${escapeHtml(q.context)}</div>
        </details>
      `;
    }

    // Textbook exhibit figure
    let figureHtml = '';
    if (q.image) {
      figureHtml = `
        <figure class="quiz-figure">
          <img src="${escapeHtml(assetUrl(q.image))}" alt="Exhibit diagram for ${escapeHtml(q.num)}" data-zoom-diagram loading="eager">
          <figcaption>${isEn ? 'Click to enlarge' : '点击放大'}</figcaption>
        </figure>
      `;
    }

    const pillClass = q.type === 'multi'
      ? 'quiz-pill--multi'
      : (q.type === 'study' ? 'quiz-pill--study' : (q.type === 'tf' ? 'quiz-pill--tf' : 'quiz-pill--type'));

    // Interactive body: Study Card or Choice Options
    let bodyHtml = '';
    if (q.type === 'study') {
      if (!isRecite && !session.revealedStudy && !isAnswered) {
        bodyHtml = `
          <div class="quiz-submit-row">
            <button type="button" class="quiz-btn quiz-btn--dark" id="btn-reveal-study">查看答案</button>
          </div>
        `;
      } else {
        const resultMod = isAnswered
          ? (ansState.isCorrect ? 'quiz-result--correct' : 'quiz-result--wrong')
          : 'quiz-result--recite';
        const verdictText = isAnswered
          ? (ansState.isCorrect ? '已掌握' : '已加入错题')
          : '参考答案';

        bodyHtml = `
          <div class="quiz-result ${resultMod}">
            <div class="quiz-result__head">
              <span class="quiz-result__verdict">${verdictText}</span>
            </div>
            ${q.answerText ? `<span class="quiz-result__label">参考答案</span><div class="quiz-result__answer-box">${escapeHtml(q.answerText)}</div>` : ''}
            ${q.explanation ? `<span class="quiz-result__label">解析</span><div class="quiz-result__body">${escapeHtml(q.explanation)}</div>` : ''}
            <div class="quiz-result__foot">
              <div class="quiz-result__foot-btns">
                <button type="button" class="quiz-btn quiz-btn--sage quiz-btn--sm" id="btn-study-master">已掌握 ✓</button>
                <button type="button" class="quiz-btn quiz-btn--primary quiz-btn--sm" id="btn-study-wrong">加入错题</button>
              </div>
              ${!isRecite ? '<button type="button" class="quiz-text-link" id="btn-hide-study">收起</button>' : ''}
            </div>
          </div>
        `;
      }
    } else {
      const correctSet = new Set(q.answer || []);
      const showSolution = isAnswered || isRecite;
      const chosenSet = new Set(isAnswered ? (ansState.choice || []) : Array.from(session.pendingMulti));

      const optsHtml = (q.options || []).map(opt => {
        let cls = 'quiz-option';
        let mark = '';
        if (isAnswered) {
          const isRight = correctSet.has(opt.key);
          const isChosen = chosenSet.has(opt.key);
          if (isRight && isChosen) {
            cls += ' is-correct';
            mark = '✓';
          } else if (isRight && !isChosen) {
            cls += q.type === 'multi' ? ' is-missed' : ' is-correct';
            mark = q.type === 'multi' ? '漏选 ✓' : '✓';
          } else if (!isRight && isChosen) {
            cls += ' is-wrong';
            mark = '✗';
          }
        } else if (isRecite) {
          if (correctSet.has(opt.key)) {
            cls += ' is-correct';
            mark = '正确答案 ✓';
          }
        } else if (chosenSet.has(opt.key)) {
          cls += ' is-selected';
          mark = '已选';
        }
        return `
          <button type="button" class="${cls}" data-opt-key="${escapeHtml(opt.key)}" ${showSolution ? 'disabled' : ''}>
            <span class="quiz-option__key">${escapeHtml(opt.key)}</span>
            <span class="quiz-option__text">${escapeHtml(opt.text)}</span>
            <span class="quiz-option__mark">${mark}</span>
          </button>
        `;
      }).join('');

      let submitRowHtml = '';
      if (q.type === 'multi' && !showSolution) {
        const multiHint = q.multiKind === 'indeterminate'
          ? '不定项（单选或多选） · 按 <kbd>Enter</kbd> 提交'
          : '多选 · 按 <kbd>Enter</kbd> 提交';
        submitRowHtml = `
          <div class="quiz-submit-row">
            <button type="button" class="quiz-btn quiz-btn--dark" id="btn-submit-multi" ${session.pendingMulti.size === 0 ? 'disabled' : ''}>
              提交答案 (${session.pendingMulti.size} 项已选)
            </button>
            <span class="quiz-submit-hint">${multiHint}</span>
          </div>
        `;
      }

      let resultHtml = '';
      if (showSolution) {
        const expText = q.explanation && q.explanation.trim()
          ? q.explanation
          : (isEn ? `The correct option is ${q.answer.join(', ')}.` : `本题正确答案为 ${formatChoiceText(q, q.answer)}。`);

        if (isAnswered) {
          const verdict = ansState.isCorrect
            ? (isEn ? 'Correct ✓' : '正确 ✓')
            : (isEn ? 'Incorrect' : '错误 · 已加入错题');
          resultHtml = `
            <div class="quiz-result ${ansState.isCorrect ? 'quiz-result--correct' : 'quiz-result--wrong'}">
              <div class="quiz-result__head">
                <span class="quiz-result__verdict">${verdict}</span>
                <div class="quiz-result__answers">
                  <span>${isEn ? 'Yours:' : '已选：'}<strong>${escapeHtml(formatChoiceText(q, ansState.choice))}</strong></span>
                  <span>${isEn ? 'Answer:' : '答案：'}<strong>${escapeHtml(formatChoiceText(q, q.answer))}</strong></span>
                </div>
              </div>
              <span class="quiz-result__label">${isEn ? 'EXPLANATION' : '解析'}</span>
              <div class="quiz-result__body">${escapeHtml(expText)}</div>
              <div class="quiz-result__foot">
                <button type="button" class="quiz-text-link" id="btn-redo-question">↻ ${isEn ? 'Retry' : '重做'}</button>
                ${isInWrong ? `<button type="button" class="quiz-text-link" id="btn-remove-wrong-inline">${isEn ? 'Remove from wrong book' : '移出错题'}</button>` : ''}
              </div>
            </div>
          `;
        } else {
          // Recite mode (not yet answered)
          resultHtml = `
            <div class="quiz-result quiz-result--recite">
              <div class="quiz-result__head">
                <span class="quiz-result__verdict">${isEn ? 'Answer' : '参考答案'}</span>
                <div class="quiz-result__answers">
                  <span>${isEn ? 'Answer:' : '答案：'}<strong>${escapeHtml(formatChoiceText(q, q.answer))}</strong></span>
                </div>
              </div>
              <span class="quiz-result__label">${isEn ? 'EXPLANATION' : '解析'}</span>
              <div class="quiz-result__body">${escapeHtml(expText)}</div>
              <div class="quiz-result__foot">
                <div class="quiz-result__foot-btns">
                  <button type="button" class="quiz-btn quiz-btn--sage quiz-btn--sm" id="btn-recite-master">已掌握 ✓</button>
                  <button type="button" class="quiz-btn quiz-btn--primary quiz-btn--sm" id="btn-recite-wrong">加入错题</button>
                </div>
              </div>
            </div>
          `;
        }
      }

      bodyHtml = `<div class="quiz-options">${optsHtml}</div>${submitRowHtml}${resultHtml}`;
    }

    const isFirst = session.index === 0;
    const isLast = session.index === session.list.length - 1;
    const nextSec = getNextSectionName();
    const posPct = Math.round(((session.index + 1) / session.list.length) * 100);
    const nextLabel = isLast
      ? (nextSec ? '本章小结 →' : '查看小结 →')
      : '下一题 →';

    stageEl.innerHTML = `
      <article class="quiz-card ${isEn ? 'is-en' : ''}">
        <div class="quiz-card__top-track" aria-hidden="true">
          <div class="quiz-card__top-fill" style="width:${posPct}%"></div>
        </div>

        <div class="quiz-card__inner">
          <div class="quiz-card__meta">
            <div class="quiz-card__meta-left">
              <span class="quiz-q-index">${String(session.index + 1).padStart(2, '0')} <small>/ ${session.list.length}</small></span>
              <span class="quiz-pill ${pillClass}">${escapeHtml(questionTypeLabel(q, course.lang, course))}</span>
              <span class="quiz-pill">${escapeHtml(q.section)}</span>
              <span class="quiz-pill quiz-pill--num">#${escapeHtml(q.num)}</span>
            </div>
            <div class="quiz-card__meta-right">
              <button type="button" class="quiz-flag-btn ${isStarred ? 'is-starred' : ''}" id="btn-toggle-star" title="快捷键 S">
                ${isStarred ? '★ 已收藏' : '☆ 收藏'}
              </button>
              <button type="button" class="quiz-flag-btn ${isInWrong ? 'is-wrong' : ''}" id="btn-toggle-wrong">
                ${isInWrong ? '✓ 错题本' : '+ 错题'}
              </button>
            </div>
          </div>

          ${contextHtml}
          ${figureHtml}

          <div class="quiz-stem">${formatStemHtml(q.stem)}</div>

          ${bodyHtml}

          <div class="quiz-nav-bar">
            <div class="quiz-nav-buttons">
              <button type="button" class="quiz-btn quiz-btn--ghost" id="btn-prev" ${isFirst ? 'disabled' : ''}>← 上一题</button>
              <button type="button" class="quiz-btn ${isLast ? 'quiz-btn--primary' : 'quiz-btn--dark'}" id="btn-next">${nextLabel}</button>
            </div>
            <div class="quiz-nav-right">
              ${!isRecite ? `<label class="quiz-auto-toggle"><input type="checkbox" id="opt-auto-next" ${state.prefs.autoNext ? 'checked' : ''}><span>答对自动下一题</span></label>` : ''}
              <div class="quiz-kbd-hint">
                <kbd>A</kbd>–<kbd>D</kbd> 作答 · <kbd>←</kbd><kbd>→</kbd> 切题 · <kbd>Enter</kbd> 继续 · <kbd>S</kbd> 收藏 · <kbd>G</kbd> 题号
              </div>
            </div>
          </div>
        </div>
      </article>
    `;

    bindQuestionEvents(q);
    highlightSheetCurrent();
  }

  function scheduleAutoAdvanceIfEnabled(isCorrect) {
    if (!isCorrect || !state.prefs.autoNext) return;
    if (session.index >= session.list.length - 1) return;
    clearAutoNext();
    autoNextTimer = setTimeout(() => {
      autoNextTimer = null;
      stepQuestion(1);
    }, 680);
  }

  function bindQuestionEvents(q) {
    // Option clicks
    stageEl.querySelectorAll('[data-opt-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        clearAutoNext();
        const key = btn.dataset.optKey;
        if (q.type === 'multi') {
          if (session.pendingMulti.has(key)) session.pendingMulti.delete(key);
          else session.pendingMulti.add(key);
          renderCurrentQuestion();
        } else {
          const isCorrect = (q.answer || []).includes(key);
          session.redoActive = false;
          recordAnswer(q, [key], isCorrect);
          renderCurrentQuestion();
          scheduleAutoAdvanceIfEnabled(isCorrect);
        }
      });
    });

    // Multi-select submit
    document.getElementById('btn-submit-multi')?.addEventListener('click', () => {
      clearAutoNext();
      const chosen = Array.from(session.pendingMulti).sort();
      const target = (q.answer || []).slice().sort();
      const isCorrect = chosen.length === target.length && chosen.every((v, i) => v === target[i]);
      session.redoActive = false;
      session.pendingMulti.clear();
      recordAnswer(q, chosen, isCorrect);
      renderCurrentQuestion();
      scheduleAutoAdvanceIfEnabled(isCorrect);
    });

    // Study card actions
    document.getElementById('btn-reveal-study')?.addEventListener('click', () => {
      session.revealedStudy = true;
      renderCurrentQuestion();
    });
    document.getElementById('btn-hide-study')?.addEventListener('click', () => {
      session.revealedStudy = false;
      session.redoActive = true;
      renderCurrentQuestion();
    });
    document.getElementById('btn-study-master')?.addEventListener('click', () => {
      session.redoActive = false;
      recordAnswer(q, ['MASTERED'], true);
      if (state.wrong[q.id]) {
        delete state.wrong[q.id];
        saveState();
        updateStudioMetrics();
      }
      showToast('已标记掌握');
      renderCurrentQuestion();
      scheduleAutoAdvanceIfEnabled(true);
    });
    document.getElementById('btn-study-wrong')?.addEventListener('click', () => {
      session.redoActive = false;
      recordAnswer(q, ['NEEDS_REVIEW'], false);
      showToast('已加入错题');
      renderCurrentQuestion();
    });

    // Recite mode quick marks
    document.getElementById('btn-recite-master')?.addEventListener('click', () => {
      recordAnswer(q, q.answer || ['MASTERED'], true);
      if (state.wrong[q.id]) {
        delete state.wrong[q.id];
        saveState();
        updateStudioMetrics();
      }
      showToast('已标记掌握');
      if (session.index < session.list.length - 1) stepQuestion(1);
      else renderCurrentQuestion();
    });
    document.getElementById('btn-recite-wrong')?.addEventListener('click', () => {
      recordAnswer(q, ['NEEDS_REVIEW'], false);
      showToast('已加入错题');
      renderCurrentQuestion();
    });

    // Redo single question
    document.getElementById('btn-redo-question')?.addEventListener('click', () => {
      clearAutoNext();
      session.redoActive = true;
      session.pendingMulti.clear();
      renderCurrentQuestion();
    });

    // Inline remove from wrong book
    document.getElementById('btn-remove-wrong-inline')?.addEventListener('click', () => {
      delete state.wrong[q.id];
      saveState();
      updateStudioMetrics();
      showToast('已移出错题本');
      if (session.filter === 'wrong') rebuildList(false);
      else renderCurrentQuestion();
    });

    // Star / Wrong toggles
    document.getElementById('btn-toggle-star')?.addEventListener('click', () => toggleStar(q));
    document.getElementById('btn-toggle-wrong')?.addEventListener('click', () => {
      if (state.wrong[q.id]) {
        delete state.wrong[q.id];
        showToast('已移出错题本');
      } else {
        state.wrong[q.id] = { courseId: session.courseId, lastChoice: state.records[q.id]?.choice || [], count: 1, updatedAt: Date.now() };
        showToast('已加入错题本');
      }
      saveState();
      updateStudioMetrics();
      if (!sheetOverlay.hidden) renderAnswerSheet();
      if (session.filter === 'wrong' && !state.wrong[q.id]) rebuildList(false);
      else renderCurrentQuestion();
    });

    // Auto-next preference toggle
    document.getElementById('opt-auto-next')?.addEventListener('change', e => {
      state.prefs.autoNext = Boolean(e.target.checked);
      saveState();
      showToast(state.prefs.autoNext ? '已开启自动下一题' : '已关闭自动下一题');
    });

    // Diagram zoom
    stageEl.querySelector('[data-zoom-diagram]')?.addEventListener('click', () => {
      diagramImg.src = assetUrl(q.image);
      diagramTitle.textContent = `${q.section} · #${q.num}`;
      diagramDialog.showModal();
    });

    // Nav prev / next
    document.getElementById('btn-prev')?.addEventListener('click', () => stepQuestion(-1));
    document.getElementById('btn-next')?.addEventListener('click', () => {
      clearAutoNext();
      if (session.index === session.list.length - 1) {
        session.showSummary = true;
        renderCurrentQuestion();
      } else {
        stepQuestion(1);
      }
    });
  }

  function toggleStar(q) {
    if (state.starred[q.id]) {
      delete state.starred[q.id];
      showToast('已取消收藏');
    } else {
      state.starred[q.id] = { courseId: session.courseId, updatedAt: Date.now() };
      showToast('已收藏');
    }
    saveState();
    updateStudioMetrics();
    if (!sheetOverlay.hidden) renderAnswerSheet();
    if (session.filter === 'starred' && !state.starred[q.id]) rebuildList(false);
    else renderCurrentQuestion();
  }

  function stepQuestion(delta) {
    clearAutoNext();
    const nxt = session.index + delta;
    if (nxt < 0) return;
    if (nxt >= session.list.length) {
      session.showSummary = true;
      renderCurrentQuestion();
      return;
    }
    session.showSummary = false;
    session.index = nxt;
    session.pendingMulti.clear();
    session.revealedStudy = false;
    session.redoActive = false;
    renderCurrentQuestion();
  }

  function selectSection(sec) {
    clearAutoNext();
    session.section = sec;
    state.lastSection[session.courseId] = sec;
    saveState();
    renderChapterSyllabus();
    rebuildList(true);
    if (isMobileViewport()) setMobileSyllabusOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // =========================================================================
  // Slide-Over Question Navigator Drawer (Grouped by Chapter in All-View)
  // =========================================================================
  function openAnswerSheet() {
    sheetOverlay.hidden = false;
    document.body.classList.add('quiz-drawer-open');
    renderAnswerSheet();
    requestAnimationFrame(() => {
      sheetGrid.querySelector('.quiz-sheet-tile.is-current')?.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
  }

  function closeAnswerSheet() {
    sheetOverlay.hidden = true;
    document.body.classList.remove('quiz-drawer-open');
  }

  function renderAnswerSheet() {
    if (sheetOverlay.hidden) return;

    if (!session.list.length) {
      sheetGrid.innerHTML = '<p class="quiz-wb-empty">暂无题目</p>';
      return;
    }

    const shouldGroup = session.section === 'all' && session.order === 'sequence';
    if (!shouldGroup) {
      const tiles = session.list.map((q, idx) => renderSheetTile(q, idx)).join('');
      sheetGrid.innerHTML = `<div class="quiz-sheet-grid">${tiles}</div>`;
      return;
    }

    // Group tiles cleanly by chapter header so even 1,403 Mankiw questions are effortless to scan
    const groups = [];
    let currentGroup = null;
    session.list.forEach((q, idx) => {
      if (!currentGroup || currentGroup.section !== q.section) {
        currentGroup = { section: q.section, items: [] };
        groups.push(currentGroup);
      }
      currentGroup.items.push({ q, idx });
    });

    sheetGrid.innerHTML = groups.map(g => {
      let done = 0;
      const tiles = g.items.map(({ q, idx }) => {
        if (state.records[q.id]) done++;
        return renderSheetTile(q, idx);
      }).join('');
      return `
        <div class="quiz-sheet-group">
          <div class="quiz-sheet-group__head">
            <span>${escapeHtml(g.section)}</span>
            <small>${done}/${g.items.length}</small>
          </div>
          <div class="quiz-sheet-grid">${tiles}</div>
        </div>
      `;
    }).join('');
  }

  function renderSheetTile(q, idx) {
    const r = state.records[q.id];
    const status = r ? (r.status === 'correct' ? 'is-correct' : 'is-wrong') : '';
    const starred = state.starred[q.id] ? 'is-starred' : '';
    const cur = !session.showSummary && idx === session.index ? 'is-current' : '';
    return `<button type="button" class="quiz-sheet-tile ${status} ${starred} ${cur}" data-jump-idx="${idx}" title="${escapeHtml(q.section)} · #${escapeHtml(q.num)}">${idx + 1}</button>`;
  }

  function highlightSheetCurrent() {
    if (sheetOverlay.hidden) return;
    sheetGrid.querySelectorAll('.quiz-sheet-tile').forEach(tile => {
      tile.classList.toggle('is-current', !session.showSummary && Number(tile.dataset.jumpIdx) === session.index);
    });
  }

  // =========================================================================
  // Wrong Book & Export Studio
  // =========================================================================
  async function ensureAllCoursesLoadedForIds(idsMap) {
    const needed = new Set();
    Object.values(idsMap).forEach(entry => {
      if (entry && entry.courseId) needed.add(entry.courseId);
    });
    await Promise.all(Array.from(needed).map(cid => loadCourseData(cid).catch(() => null)));
  }

  async function openWrongBookModal(defaultScope = 'all') {
    wbCourseFilter.innerHTML = '<option value="all">全部课程</option>' +
      courseMetaList.map(c => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.zhTitle)}</option>`).join('');
    wbCourseFilter.value = (defaultScope && courseMetaList.some(c => c.id === defaultScope)) ? defaultScope : 'all';
    wbSourceFilter.value = 'wrong';
    wbListEl.innerHTML = '<p class="quiz-loading">加载中…</p>';
    wbDialog.showModal();

    await ensureAllCoursesLoadedForIds({ ...state.wrong, ...state.starred });
    renderWrongBookList();
  }

  function collectExportItems() {
    const courseFilter = wbCourseFilter.value;
    const sourceFilter = wbSourceFilter.value;
    const items = [];

    const targetCourses = courseFilter === 'all'
      ? courseMetaList.map(c => c.id)
      : [courseFilter];

    for (const cid of targetCourses) {
      const course = courseCache.get(cid);
      if (!course) continue;
      for (const q of course.questions) {
        const w = state.wrong[q.id];
        const s = state.starred[q.id];
        const include =
          (sourceFilter === 'wrong' && w) ||
          (sourceFilter === 'starred' && s) ||
          (sourceFilter === 'both' && (w || s));
        if (include) {
          items.push({ course, question: q, wrongEntry: w || null, starredEntry: s || null });
        }
      }
    }
    return items;
  }

  function renderWrongBookList() {
    const items = collectExportItems();
    const includeAns = optIncludeAnswer.checked;
    const includeMine = optIncludeMine.checked;

    wbCountText.textContent = `共 ${items.length} 题`;
    const isSingleCourse = wbCourseFilter.value !== 'all';
    btnDrillWrong.hidden = !(items.length > 0 && isSingleCourse && wbSourceFilter.value !== 'both');
    btnClearWrong.hidden = !(items.length > 0 && wbSourceFilter.value === 'wrong');

    if (!items.length) {
      wbListEl.innerHTML = '<div class="quiz-wb-empty">暂无记录，做错的题目会自动保存在这里。</div>';
      return;
    }

    wbListEl.innerHTML = items.map(({ course, question: q, wrongEntry }) => {
      const hasWrongChoice = Boolean(wrongEntry?.lastChoice?.length);
      const myChoice = hasWrongChoice ? formatChoiceText(q, wrongEntry.lastChoice) : '—';
      const rightAns = q.type === 'study' ? (q.answerText || '见解析') : formatChoiceText(q, q.answer);
      const optsHtml = renderWrongBookOptions(q, wrongEntry, includeAns, includeMine, 'quiz-wb');
      const imgHtml = q.image ? `<div class="quiz-wb-item__fig"><img src="${escapeHtml(assetUrl(q.image))}" alt="" loading="lazy"></div>` : '';

      const ansParts = [];
      if (includeMine && hasWrongChoice) {
        ansParts.push(`<span class="quiz-wb-mine">我的错选：<strong>${escapeHtml(myChoice)}</strong></span>`);
      }
      if (includeAns) {
        ansParts.push(`<span class="quiz-wb-right">正确答案：<strong>${escapeHtml(rightAns)}</strong></span>`);
      }

      return `
        <article class="quiz-wb-item">
          <div class="quiz-wb-item__top">
            <div class="quiz-wb-item__tags">
              <span class="quiz-pill">${escapeHtml(course.zhTitle)}</span>
              <span class="quiz-pill">${escapeHtml(q.section)}</span>
              <span class="quiz-pill quiz-pill--num">#${escapeHtml(q.num)}</span>
              ${wrongEntry ? `<span class="quiz-tag quiz-tag--red">错 ${wrongEntry.count} 次</span>` : ''}
            </div>
            <div class="quiz-wb-item__actions">
              <button type="button" class="quiz-text-link" data-wb-course="${escapeHtml(course.id)}" data-wb-section="${escapeHtml(q.section)}" data-wb-qid="${escapeHtml(q.id)}">定位此题 ↗</button>
              ${wrongEntry ? `<button type="button" class="quiz-text-danger" data-wb-remove="${escapeHtml(q.id)}">移出错题</button>` : ''}
            </div>
          </div>
          ${imgHtml}
          <p class="quiz-wb-item__stem">${formatStemHtml(q.stem)}</p>
          ${optsHtml}
          ${ansParts.length ? `<p class="quiz-wb-item__ans">${ansParts.join(' <span class="meta-dot">·</span> ')}</p>` : ''}
          ${includeAns && q.explanation ? `<p class="quiz-wb-item__exp">${escapeHtml(q.explanation)}</p>` : ''}
        </article>
      `;
    }).join('');
  }

  // =========================================================================
  // Direct PDF Export (Lazy-loaded html2canvas + jsPDF, per-page A4 packing)
  // =========================================================================
  let pdfLibsPromise = null;

  function loadScriptWithFallback(urls) {
    return new Promise((resolve, reject) => {
      let idx = 0;
      function tryNext() {
        if (idx >= urls.length) {
          reject(new Error('无法加载 PDF 生成库'));
          return;
        }
        const script = document.createElement('script');
        script.src = urls[idx++];
        script.async = true;
        const timer = setTimeout(() => {
          script.remove();
          tryNext();
        }, 12000);
        script.onload = () => {
          clearTimeout(timer);
          resolve();
        };
        script.onerror = () => {
          clearTimeout(timer);
          script.remove();
          tryNext();
        };
        document.head.appendChild(script);
      }
      tryNext();
    });
  }

  function ensurePdfLibs() {
    if (window.html2canvas && window.jspdf?.jsPDF) return Promise.resolve();
    if (!pdfLibsPromise) {
      pdfLibsPromise = Promise.all([
        window.html2canvas
          ? Promise.resolve()
          : loadScriptWithFallback([
              'https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js',
              'https://unpkg.com/html2canvas@1.4.1/dist/html2canvas.min.js'
            ]),
        window.jspdf?.jsPDF
          ? Promise.resolve()
          : loadScriptWithFallback([
              'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
              'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js'
            ])
      ]).catch(err => {
        pdfLibsPromise = null;
        throw err;
      });
    }
    return pdfLibsPromise;
  }

  const QBANK_LOGO_DATA_URI =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 40 40" fill="none">' +
      '<rect x="2" y="2" width="36" height="36" rx="9" fill="#262b27"/>' +
      '<circle cx="19" cy="19" r="8.5" stroke="#fffefa" stroke-width="3.2"/>' +
      '<path d="M23.5 23.5L30 30" stroke="#b43e37" stroke-width="3.4" stroke-linecap="round"/>' +
      '<circle cx="29.5" cy="11.5" r="2.2" fill="#b43e37"/>' +
      '</svg>'
    );

  const PDF_EXPORT_STYLES = `
    .pdf-doc { font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif; color: #262b27; line-height: 1.62; font-size: 13px; -webkit-font-smoothing: antialiased; }
    .pdf-page { position: relative; width: 794px; height: 1123px; padding: 46px 52px 64px; background: #ffffff; box-sizing: border-box; overflow: hidden; }
    .pdf-page--measure { height: auto; min-height: 0; overflow: visible; }
    .pdf-page--overflow { height: auto; min-height: 1123px; overflow: visible; padding-bottom: 72px; }
    .pdf-head { display: table; width: 100%; border-bottom: 1.5px solid #262b27; padding-bottom: 14px; margin-bottom: 14px; }
    .pdf-head__left { display: table-cell; vertical-align: middle; }
    .pdf-head__right { display: table-cell; vertical-align: middle; text-align: right; }
    .pdf-brand { display: table; }
    .pdf-brand__icon-cell { display: table-cell; vertical-align: middle; width: 42px; }
    .pdf-brand__icon { display: block; width: 34px; height: 34px; }
    .pdf-brand__text-cell { display: table-cell; vertical-align: middle; }
    .pdf-brand__name { margin: 0; font-size: 22px; font-weight: 700; line-height: 1.1; letter-spacing: -0.03em; color: #262b27; }
    .pdf-brand__name span { color: #b43e37; }
    .pdf-brand__tag { margin: 3px 0 0; font-size: 10px; color: #7a857b; letter-spacing: 0.01em; }
    .pdf-head__title { font-size: 13px; font-weight: 700; color: #262b27; }
    .pdf-head__sub { margin-top: 3px; font-size: 10.5px; color: #727f74; }
    .pdf-q { padding: 13px 0 15px; border-bottom: 1px solid #e4e6de; box-sizing: border-box; }
    .pdf-q.is-last-on-page { border-bottom: 0; padding-bottom: 8px; }
    .pdf-meta { margin-bottom: 7px; font-size: 11px; line-height: 1.4; color: #6e7b70; }
    .pdf-meta > span { display: inline-block; vertical-align: middle; margin-right: 6px; }
    .pdf-meta .pdf-num { color: #262b27; font-weight: 750; font-size: 12px; }
    .pdf-meta .pdf-cnt { color: #b43e37; background: #fcf0ee; border: 1px solid #ecc6bf; padding: 1px 6px; border-radius: 999px; font-size: 10px; font-weight: 700; }
    .pdf-ctx { background: #f6f6f0; border-left: 2.5px solid #94a296; padding: 8px 12px; margin: 0 0 9px; font-size: 11.8px; line-height: 1.62; color: #445047; white-space: pre-line; }
    .pdf-fig { margin: 4px 0 10px; text-align: center; }
    .pdf-fig img { max-width: 400px; max-height: 210px; width: auto; height: auto; border: 1px solid #e2e4dc; display: inline-block; }
    .pdf-stem { font-size: 13.8px; font-weight: 620; line-height: 1.65; color: #1f2420; margin: 0 0 9px; white-space: pre-line; overflow-wrap: break-word; }
    .pdf-opts { list-style: none; padding: 0; margin: 0 0 6px; }
    .pdf-opt { display: table; width: 100%; box-sizing: border-box; padding: 6px 10px; margin-bottom: 5px; border: 1px solid #e4e6de; border-radius: 5px; background: #fcfcfa; font-size: 12.6px; line-height: 1.54; color: #364138; }
    .pdf-opt:last-child { margin-bottom: 0; }
    .pdf-opt__key-cell { display: table-cell; width: 27px; vertical-align: top; padding-top: 1px; }
    .pdf-opt__key { display: inline-block; width: 20px; height: 20px; line-height: 20px; text-align: center; border-radius: 4px; background: #efefea; color: #4f5e53; font-size: 11px; font-weight: 750; }
    .pdf-opt__text { display: table-cell; vertical-align: top; padding-right: 8px; overflow-wrap: break-word; }
    .pdf-opt__tag { display: table-cell; width: 70px; vertical-align: top; text-align: right; font-size: 10.5px; font-weight: 750; white-space: nowrap; }
    .pdf-opt.is-wrong-pick { background: #fdf1ef; border-color: #e4b8b1; color: #78241f; }
    .pdf-opt.is-wrong-pick .pdf-opt__key { background: #b43e37; color: #ffffff; }
    .pdf-opt.is-wrong-pick .pdf-opt__tag { color: #b43e37; }
    .pdf-opt.is-right-ans { background: #eef6f0; border-color: #b9d3c1; color: #1b3a26; }
    .pdf-opt.is-right-ans .pdf-opt__key { background: #2e6946; color: #ffffff; }
    .pdf-opt.is-right-ans .pdf-opt__tag { color: #2e6946; }
    .pdf-ans { margin-top: 8px; padding: 9px 12px; background: #f8f7f3; border-left: 3px solid #b43e37; border-radius: 0 5px 5px 0; font-size: 12px; line-height: 1.62; }
    .pdf-ans--clean { border-left-color: #2e6946; }
    .pdf-ans-line > span { display: inline-block; margin-right: 14px; }
    .pdf-mine { color: #b43e37; }
    .pdf-right { color: #2e6946; }
    .pdf-exp { margin: 6px 0 0; color: #435046; white-space: pre-line; line-height: 1.65; }
    .pdf-foot { position: absolute; left: 52px; right: 52px; bottom: 22px; display: table; width: 690px; font-size: 10px; color: #879288; border-top: 1px solid #e8eae2; padding-top: 8px; }
    .pdf-foot__left { display: table-cell; vertical-align: middle; }
    .pdf-foot__right { display: table-cell; vertical-align: middle; text-align: right; font-variant-numeric: tabular-nums; }
    .pdf-foot__icon { display: inline-block; vertical-align: -3px; width: 14px; height: 14px; margin-right: 6px; }
  `;

  function buildPdfQuestionHtml({ course, question: q, wrongEntry }, i, includeAns, includeMine) {
    const hasWrongChoice = Boolean(wrongEntry?.lastChoice?.length);
    const optsHtml = renderWrongBookOptions(q, wrongEntry, includeAns, includeMine, 'pdf');
    const imgHtml = q.image ? `<div class="pdf-fig"><img src="${escapeHtml(assetUrl(q.image))}" alt=""></div>` : '';
    const ctxText = (q.context || '').trim();
    const ctxHtml = ctxText ? `<div class="pdf-ctx">${escapeHtml(ctxText)}</div>` : '';
    const stemText = (q.stem || '').trim();
    const expText = (q.explanation || '').trim();
    const ansStr = q.type === 'study' ? ((q.answerText || '').trim()) : formatChoiceText(q, q.answer);

    const summaryParts = [];
    if (includeMine && hasWrongChoice) {
      summaryParts.push(`<span class="pdf-mine">我的错选：<strong>${escapeHtml(formatChoiceText(q, wrongEntry.lastChoice))}</strong></span>`);
    }
    if (includeAns) {
      summaryParts.push(`<span class="pdf-right">正确答案：<strong>${escapeHtml(ansStr || '见解析')}</strong></span>`);
    }

    const ansBox = (summaryParts.length || (includeAns && expText)) ? `
      <div class="pdf-ans${includeMine && hasWrongChoice ? '' : ' pdf-ans--clean'}">
        ${summaryParts.length ? `<div class="pdf-ans-line">${summaryParts.join('')}</div>` : ''}
        ${includeAns && expText ? `<p class="pdf-exp">${escapeHtml(expText)}</p>` : ''}
      </div>
    ` : '';

    return `
      <article class="pdf-q">
        <div class="pdf-meta">
          <span class="pdf-num">${String(i + 1).padStart(2, '0')}</span>
          <span>${escapeHtml(course.zhTitle)} · ${escapeHtml(q.section)} · #${escapeHtml(q.num)}</span>
          ${wrongEntry ? `<span class="pdf-cnt">错 ${wrongEntry.count} 次</span>` : ''}
        </div>
        ${ctxHtml}
        ${imgHtml}
        <div class="pdf-stem">${escapeHtml(stemText)}</div>
        ${optsHtml}
        ${ansBox}
      </article>
    `;
  }

  function buildPdfHeaderHtml(sourceTitle, selectedCourse, dateStr, totalCount, includeAns) {
    const docLabel = selectedCourse ? `${selectedCourse.zhTitle} · ${sourceTitle}` : sourceTitle;
    return `
      <div class="pdf-head" id="pdf-head-tpl">
        <div class="pdf-head__left">
          <div class="pdf-brand">
            <span class="pdf-brand__icon-cell"><img class="pdf-brand__icon" src="${QBANK_LOGO_DATA_URI}" alt=""></span>
            <span class="pdf-brand__text-cell">
              <div class="pdf-brand__name">QBank<span>.</span></div>
              <div class="pdf-brand__tag">A lightweight question bank built for final exam review.</div>
            </span>
          </div>
        </div>
        <div class="pdf-head__right">
          <div class="pdf-head__title">${escapeHtml(docLabel)}</div>
          <div class="pdf-head__sub">${dateStr} · 共 ${totalCount} 题${includeAns ? '' : ' · 空白卷'}</div>
        </div>
      </div>
    `;
  }

  function printHtmlFallback(items) {
    const includeAns = optIncludeAnswer.checked;
    const includeMine = optIncludeMine.checked;
    const dateStr = new Date().toISOString().slice(0, 10);
    const sourceTitle = { wrong: '错题本', starred: '收藏', both: '错题与收藏' }[wbSourceFilter.value];
    const selectedCourse = courseMetaList.find(c => c.id === wbCourseFilter.value);
    const headHtml = buildPdfHeaderHtml(sourceTitle, selectedCourse, dateStr, items.length, includeAns);
    const bodyHtml = items.map((item, i) => buildPdfQuestionHtml(item, i, includeAns, includeMine)).join('');
    const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>QBank ${escapeHtml(sourceTitle)} (${dateStr})</title><style>${PDF_EXPORT_STYLES} body{margin:0;background:#fff} .pdf-page{width:auto;height:auto;padding:24px 28px;overflow:visible} .pdf-q{break-inside:avoid} @media print{.pdf-page{padding:0}}</style></head><body><div class="pdf-doc"><div class="pdf-page">${headHtml}${bodyHtml}</div></div></body></html>`;

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
    document.body.appendChild(iframe);
    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(html);
    doc.close();
    setTimeout(() => {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
      setTimeout(() => iframe.remove(), 2000);
    }, 350);
  }

  async function waitForImages(container) {
    const imgs = Array.from(container.querySelectorAll('img'));
    await Promise.all(imgs.map(img => {
      if (img.complete && img.naturalWidth > 0) return Promise.resolve();
      return new Promise(res => {
        img.addEventListener('load', res, { once: true });
        img.addEventListener('error', res, { once: true });
      });
    }));
  }

  async function exportItemsToPdf(items, btnEl) {
    const includeAns = optIncludeAnswer.checked;
    const includeMine = optIncludeMine.checked;
    const dateStr = new Date().toISOString().slice(0, 10);
    const sourceTitle = { wrong: '错题本', starred: '收藏', both: '错题与收藏' }[wbSourceFilter.value];
    const selectedCourse = courseMetaList.find(c => c.id === wbCourseFilter.value);
    const coursePart = selectedCourse ? `-${selectedCourse.zhTitle}` : '';
    const filename = `QBank${coursePart}-${sourceTitle}-${dateStr}.pdf`;

    const origText = btnEl.textContent;
    btnEl.disabled = true;
    btnEl.textContent = '准备生成 PDF…';

    let host = null;
    try {
      await ensurePdfLibs();

      const headHtml = buildPdfHeaderHtml(sourceTitle, selectedCourse, dateStr, items.length, includeAns);
      host = document.createElement('div');
      host.style.cssText = 'position:fixed;left:-100000px;top:0;width:794px;background:#fff;z-index:-1;pointer-events:none;';
      host.innerHTML = `<style>${PDF_EXPORT_STYLES}</style><div class="pdf-doc" id="pdf-measure-root"><div class="pdf-page pdf-page--measure">${headHtml}<div id="pdf-items-pool">${items.map((item, i) => buildPdfQuestionHtml(item, i, includeAns, includeMine)).join('')}</div></div></div>`;
      document.body.appendChild(host);

      if (document.fonts?.ready) await document.fonts.ready;
      await waitForImages(host);

      const headTpl = host.querySelector('#pdf-head-tpl');
      const headHeight = Math.ceil(headTpl.getBoundingClientRect().height) + 14;
      const qNodes = Array.from(host.querySelectorAll('#pdf-items-pool > .pdf-q'));

      // Measure inside the exact 690px print content width; keep comfortable space above footer
      const MAX_CONTENT_H = 975;
      const pages = [];
      let curPage = [];
      let curH = headHeight;

      for (const node of qNodes) {
        const h = Math.ceil(node.getBoundingClientRect().height);
        if (curPage.length > 0 && curH + h > MAX_CONTENT_H) {
          pages.push(curPage);
          curPage = [node];
          curH = h;
        } else {
          curPage.push(node);
          curH += h;
        }
      }
      if (curPage.length) pages.push(curPage);

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      const totalPages = pages.length;
      const stage = host.querySelector('#pdf-measure-root');
      let pdfPageIndex = 0;

      for (let p = 0; p < totalPages; p++) {
        btnEl.textContent = `生成 PDF (${p + 1}/${totalPages})…`;
        const pageDiv = document.createElement('div');
        pageDiv.className = 'pdf-page';
        if (p === 0) pageDiv.appendChild(headTpl.cloneNode(true));

        pages[p].forEach((n, idx) => {
          n.classList.toggle('is-last-on-page', idx === pages[p].length - 1);
          pageDiv.appendChild(n);
        });

        const foot = document.createElement('div');
        foot.className = 'pdf-foot';
        foot.innerHTML = `<span class="pdf-foot__left"><img class="pdf-foot__icon" src="${QBANK_LOGO_DATA_URI}" alt="">QBank · ${escapeHtml(sourceTitle)}${selectedCourse ? ' · ' + escapeHtml(selectedCourse.zhTitle) : ''}</span><span class="pdf-foot__right">第 ${p + 1} / ${totalPages} 页</span>`;
        pageDiv.appendChild(foot);

        stage.innerHTML = '';
        stage.appendChild(pageDiv);

        // If a single extraordinarily tall study question exceeds 1 A4 page, allow overflow slicing cleanly
        if (pageDiv.scrollHeight > 1125) {
          pageDiv.classList.add('pdf-page--overflow');
        }

        const canvas = await window.html2canvas(pageDiv, {
          scale: 3,
          useCORS: true,
          backgroundColor: '#ffffff',
          width: 794,
          windowWidth: 794,
          logging: false
        });

        // Lossless PNG at 3x (288 DPI) eliminates JPEG text fuzz and color ringing
        const imgData = canvas.toDataURL('image/png');
        const pageW = 210;
        const pageH = 297;
        const imgH = (canvas.height * pageW) / canvas.width;

        if (imgH <= pageH + 1) {
          if (pdfPageIndex > 0) pdf.addPage();
          pdf.addImage(imgData, 'PNG', 0, 0, pageW, Math.min(imgH, pageH), undefined, 'FAST');
          pdfPageIndex++;
        } else {
          let remaining = imgH;
          let offsetY = 0;
          while (remaining > 1) {
            if (pdfPageIndex > 0) pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, -offsetY, pageW, imgH, undefined, 'FAST');
            offsetY += pageH;
            remaining -= pageH;
            pdfPageIndex++;
          }
        }
      }

      pdf.save(filename);
      showToast(`已导出 PDF（共 ${items.length} 题）`);
    } catch (err) {
      printHtmlFallback(items);
      showToast('已调用浏览器打印存 PDF');
    } finally {
      host?.remove();
      btnEl.disabled = false;
      btnEl.textContent = origText;
    }
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================
  appEl.addEventListener('click', e => {
    const startBtn = e.target.closest('[data-start-course]');
    if (startBtn) {
      openCourse(startBtn.dataset.startCourse);
      return;
    }
    const chBtn = e.target.closest('[data-start-chapters]');
    if (chBtn) {
      openCourse(chBtn.dataset.startChapters, { openChapters: true });
      return;
    }
    const wrongBtn = e.target.closest('[data-start-wrong]');
    if (wrongBtn) {
      openCourse(wrongBtn.dataset.startWrong, { filter: 'wrong', section: 'all' });
      return;
    }
    const wbBtn = e.target.closest('[data-open-wrongbook]');
    if (wbBtn) {
      openWrongBookModal(wbBtn.dataset.openWrongbook);
      return;
    }
    if (e.target.closest('[data-open-backup]')) {
      backupDialog.showModal();
      return;
    }
    const resetBtn = e.target.closest('[data-open-reset]');
    if (resetBtn) {
      openResetModal(resetBtn.dataset.openReset);
    }
  });

  document.getElementById('quiz-back-home')?.addEventListener('click', goHome);

  studioCourseSelect?.addEventListener('change', () => {
    const targetId = studioCourseSelect.value;
    if (targetId && targetId !== session.courseId) {
      openCourse(targetId);
    }
  });

  // Study mode switch (作答模式 / 背题模式)
  document.querySelectorAll('[data-study-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      clearAutoNext();
      session.studyMode = btn.dataset.studyMode;
      state.prefs.studyMode = session.studyMode;
      saveState();
      syncStudyModeButtons();
      renderCurrentQuestion();
      showToast(session.studyMode === 'recite' ? '已切换到背题模式' : '已切换到作答模式');
    });
  });

  // Syllabus toggle (mobile slide-over / desktop collapse)
  btnToggleSyllabus?.addEventListener('click', () => {
    if (isMobileViewport()) {
      const open = !syllabusEl.classList.contains('is-open');
      setMobileSyllabusOpen(open);
    } else {
      session.syllabusCollapsed = !session.syllabusCollapsed;
      studioLayout.classList.toggle('is-syllabus-collapsed', session.syllabusCollapsed);
      btnToggleSyllabus.setAttribute('aria-expanded', String(!session.syllabusCollapsed));
    }
  });
  document.getElementById('btn-close-syllabus')?.addEventListener('click', () => setMobileSyllabusOpen(false));
  syllabusBackdrop?.addEventListener('click', () => setMobileSyllabusOpen(false));
  window.matchMedia('(max-width: 1024px)').addEventListener('change', e => {
    if (!e.matches) setMobileSyllabusOpen(false);
  });

  // Chapter selection in syllabus
  chapterListEl?.addEventListener('click', e => {
    const btn = e.target.closest('[data-select-section]');
    if (!btn) return;
    selectSection(btn.dataset.selectSection);
  });

  // Scope filter pills
  document.querySelectorAll('.quiz-pill-tab[data-filter]').forEach(tab => {
    tab.addEventListener('click', () => {
      session.filter = tab.dataset.filter;
      rebuildList(false);
    });
  });

  // Traversal order selector
  orderSelect?.addEventListener('change', () => {
    session.order = orderSelect.value;
    state.prefs.order = session.order;
    saveState();
    syncOrderControls();
    rebuildList(session.order === 'sequence');
  });

  btnReshuffle?.addEventListener('click', () => {
    rebuildList(false);
    showToast(`已打乱 ${session.list.length} 题`);
  });

  filterType?.addEventListener('change', () => {
    session.qtype = filterType.value;
    rebuildList(false);
  });

  let kwTimer = null;
  filterKeyword?.addEventListener('input', () => {
    clearTimeout(kwTimer);
    kwTimer = setTimeout(() => {
      session.keyword = filterKeyword.value;
      rebuildList(false);
    }, 180);
  });

  // Jump to first unanswered in current queue
  function jumpToFirstUnanswered() {
    const idx = session.list.findIndex(q => !state.records[q.id]);
    if (idx < 0) {
      showToast('已全部做完');
      return;
    }
    session.showSummary = false;
    session.index = idx;
    session.pendingMulti.clear();
    session.revealedStudy = false;
    session.redoActive = false;
    renderCurrentQuestion();
  }

  btnJumpUnanswered?.addEventListener('click', jumpToFirstUnanswered);
  document.getElementById('btn-sheet-next-unanswered')?.addEventListener('click', () => {
    jumpToFirstUnanswered();
    closeAnswerSheet();
  });

  // Answer Sheet slide-over drawer
  document.getElementById('btn-toggle-sheet')?.addEventListener('click', () => {
    if (sheetOverlay.hidden) openAnswerSheet();
    else closeAnswerSheet();
  });
  document.getElementById('btn-close-sheet')?.addEventListener('click', closeAnswerSheet);
  sheetBackdrop?.addEventListener('click', closeAnswerSheet);

  sheetGrid?.addEventListener('click', e => {
    const tile = e.target.closest('[data-jump-idx]');
    if (!tile) return;
    clearAutoNext();
    session.showSummary = false;
    session.index = Number(tile.dataset.jumpIdx);
    session.pendingMulti.clear();
    session.revealedStudy = false;
    session.redoActive = false;
    closeAnswerSheet();
    renderCurrentQuestion();
  });

  document.getElementById('btn-course-wrongbook')?.addEventListener('click', () => {
    openWrongBookModal(session.courseId || 'all');
  });

  // =========================================================================
  // Reset Progress Modal
  // =========================================================================
  function openResetModal(defaultScope = 'all') {
    const opts = [];
    if (session.courseId && session.section !== 'all') {
      opts.push({ value: 'current-section', label: `当前章节：${session.section}` });
    }
    courseMetaList.forEach(c => {
      opts.push({ value: c.id, label: c.zhTitle || c.title });
    });
    opts.push({ value: 'all', label: '全部课程' });

    resetScopeSelect.innerHTML = opts
      .map(o => `<option value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</option>`)
      .join('');

    if (defaultScope === 'current' && session.courseId) {
      resetScopeSelect.value = session.section !== 'all' ? 'current-section' : session.courseId;
    } else if (opts.some(o => o.value === defaultScope)) {
      resetScopeSelect.value = defaultScope;
    } else {
      resetScopeSelect.value = 'all';
    }
    resetIncludeWrong.checked = false;
    resetDialog.showModal();
  }

  document.getElementById('btn-studio-reset')?.addEventListener('click', () => {
    openResetModal('current');
  });

  document.getElementById('btn-sheet-reset')?.addEventListener('click', () => {
    closeAnswerSheet();
    openResetModal('current');
  });

  document.getElementById('btn-confirm-reset')?.addEventListener('click', () => {
    const scope = resetScopeSelect.value;
    const clearWrongAndStar = resetIncludeWrong.checked;

    if (scope === 'current-section' && session.courseId && session.section !== 'all') {
      const course = courseCache.get(session.courseId);
      if (course) {
        for (const q of course.questions) {
          if (q.section === session.section) {
            delete state.records[q.id];
            if (clearWrongAndStar) {
              delete state.wrong[q.id];
              delete state.starred[q.id];
            }
          }
        }
      }
      delete state.sectionPos[posKey(session.courseId, session.section)];
    } else if (scope === 'all') {
      state.records = {};
      state.lastSection = {};
      state.sectionPos = {};
      if (clearWrongAndStar) {
        state.wrong = {};
        state.starred = {};
      }
    } else {
      // Single course
      for (const qid of Object.keys(state.records)) {
        if (state.records[qid].courseId === scope) delete state.records[qid];
      }
      if (clearWrongAndStar) {
        for (const qid of Object.keys(state.wrong)) {
          if (state.wrong[qid].courseId === scope) delete state.wrong[qid];
        }
        for (const qid of Object.keys(state.starred)) {
          if (state.starred[qid].courseId === scope) delete state.starred[qid];
        }
      }
      for (const key of Object.keys(state.sectionPos)) {
        if (key.startsWith(scope + '::')) delete state.sectionPos[key];
      }
      delete state.lastSection[scope];
    }

    saveState();
    resetDialog.close();
    if (session.courseId) {
      rebuildList(false);
    } else {
      renderCourseCards();
    }
    showToast('已重置进度');
  });

  // Dialog close buttons & backdrop click
  document.querySelectorAll('[data-close-dialog]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeDialog)?.close();
    });
  });
  [wbDialog, backupDialog, resetDialog, diagramDialog].forEach(dlg => {
    dlg?.addEventListener('click', e => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
  });

  wbCourseFilter?.addEventListener('change', renderWrongBookList);
  wbSourceFilter?.addEventListener('change', renderWrongBookList);
  optIncludeAnswer?.addEventListener('change', renderWrongBookList);
  optIncludeMine?.addEventListener('change', renderWrongBookList);

  wbListEl?.addEventListener('click', e => {
    const rmBtn = e.target.closest('[data-wb-remove]');
    if (rmBtn) {
      delete state.wrong[rmBtn.dataset.wbRemove];
      saveState();
      renderWrongBookList();
      if (session.courseId) { updateStudioMetrics(); renderCurrentQuestion(); }
      else renderCourseCards();
      showToast('已移出错题本');
      return;
    }
    const jumpBtn = e.target.closest('[data-wb-qid]');
    if (jumpBtn) {
      const cid = jumpBtn.dataset.wbCourse;
      const sec = jumpBtn.dataset.wbSection;
      const qid = jumpBtn.dataset.wbQid;
      wbDialog.close();
      openCourse(cid, { section: sec, filter: 'all' }).then(() => {
        session.order = 'sequence';
        syncOrderControls();
        rebuildList(false);
        const idx = session.list.findIndex(q => q.id === qid);
        if (idx >= 0) {
          session.index = idx;
          renderCurrentQuestion();
        }
      });
    }
  });

  btnDrillWrong?.addEventListener('click', () => {
    const cid = wbCourseFilter.value;
    const filter = wbSourceFilter.value === 'starred' ? 'starred' : 'wrong';
    wbDialog.close();
    if (cid && cid !== 'all') openCourse(cid, { section: 'all', filter });
  });

  btnClearWrong?.addEventListener('click', () => {
    const scope = wbCourseFilter.value;
    const label = scope === 'all' ? '全部课程' : '当前课程';
    if (!window.confirm(`确定清空${label}的错题本吗？`)) return;
    for (const qid of Object.keys(state.wrong)) {
      if (scope === 'all' || state.wrong[qid].courseId === scope) {
        delete state.wrong[qid];
      }
    }
    saveState();
    renderWrongBookList();
    if (session.courseId) { updateStudioMetrics(); renderCurrentQuestion(); }
    else renderCourseCards();
    showToast('错题本已清空');
  });

  // Direct PDF export handler
  const btnExportPdf = document.getElementById('btn-export-pdf');
  btnExportPdf?.addEventListener('click', () => {
    const items = collectExportItems();
    if (!items.length) return showToast('当前没有可导出的题目');
    exportItemsToPdf(items, btnExportPdf);
  });

  // Backup / Restore JSON
  document.getElementById('btn-backup-export')?.addEventListener('click', () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const payload = JSON.stringify({ version: 2, exportedAt: new Date().toISOString(), state }, null, 2);
    downloadFile(`qbank-backup-${dateStr}.json`, payload, 'application/json;charset=utf-8');
    showToast('已导出备份');
  });

  document.getElementById('input-backup-import')?.addEventListener('change', async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      const imported = data.state || data;
      if (!imported || typeof imported !== 'object') throw new Error('无效的备份格式');
      const importedSectionPos = { ...(imported.sectionPos || {}) };
      if (imported.lastPos) {
        for (const [cid, pos] of Object.entries(imported.lastPos)) {
          importedSectionPos[posKey(cid, 'all')] = Number(pos) || 0;
        }
      }
      state = {
        records: { ...state.records, ...(imported.records || {}) },
        wrong: { ...state.wrong, ...(imported.wrong || {}) },
        starred: { ...state.starred, ...(imported.starred || {}) },
        lastSection: { ...state.lastSection, ...(imported.lastSection || {}) },
        sectionPos: { ...state.sectionPos, ...importedSectionPos },
        prefs: { ...state.prefs, ...(imported.prefs || {}) }
      };
      saveState();
      backupDialog.close();
      if (session.courseId) { updateStudioMetrics(); renderCurrentQuestion(); if (!sheetOverlay.hidden) renderAnswerSheet(); }
      else renderCourseCards();
      showToast('已导入恢复');
    } catch (err) {
      showToast('导入失败：' + err.message);
    } finally {
      e.target.value = '';
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!sheetOverlay.hidden) {
        e.preventDefault();
        closeAnswerSheet();
        return;
      }
      if (syllabusEl.classList.contains('is-open')) {
        e.preventDefault();
        setMobileSyllabusOpen(false);
        return;
      }
    }

    if (!session.courseId || studioView.hidden) return;
    if (wbDialog.open || backupDialog.open || resetDialog.open || diagramDialog.open || !sheetOverlay.hidden) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key.toLowerCase() === 'g') {
      e.preventDefault();
      openAnswerSheet();
      return;
    }

    if (session.showSummary) return;
    const q = session.list[session.index];
    if (!q) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepQuestion(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepQuestion(1);
    } else if (e.key.toLowerCase() === 's') {
      e.preventDefault();
      toggleStar(q);
    } else if (e.key === 'Enter') {
      if (session.studyMode === 'recite') {
        e.preventDefault();
        stepQuestion(1);
      } else if (q.type === 'study' && !session.revealedStudy && !getQuestionState(q)) {
        e.preventDefault();
        document.getElementById('btn-reveal-study')?.click();
      } else if (q.type === 'multi' && !getQuestionState(q) && session.pendingMulti.size > 0) {
        e.preventDefault();
        document.getElementById('btn-submit-multi')?.click();
      } else if (getQuestionState(q)) {
        e.preventDefault();
        stepQuestion(1);
      }
    } else if (session.studyMode === 'practice' && !getQuestionState(q) && q.type !== 'study') {
      const upper = e.key.toUpperCase();
      let targetKey = null;
      if (q.type === 'tf') {
        if (upper === 'T' || upper === '1') targetKey = 'T';
        if (upper === 'F' || upper === '2') targetKey = 'F';
      } else {
        if (/^[A-F]$/.test(upper)) targetKey = upper;
        else if (/^[1-9]$/.test(e.key)) {
          const opt = q.options?.[Number(e.key) - 1];
          if (opt) targetKey = opt.key;
        }
      }
      if (targetKey) {
        const btn = stageEl.querySelector(`[data-opt-key="${targetKey}"]`);
        if (btn && !btn.disabled) {
          e.preventDefault();
          btn.click();
        }
      }
    }
  });

  // Boot
  async function init() {
    try {
      const res = await fetch(INDEX_URL);
      if (!res.ok) throw new Error('Failed to load question bank index');
      const data = await res.json();
      courseMetaList = data.courses || [];
      renderCourseCards();

      const hash = window.location.hash.replace(/^#/, '');
      if (hash && courseMetaList.some(c => c.id === hash)) {
        openCourse(hash);
      }
    } catch (err) {
      courseGrid.innerHTML = `<p class="quiz-loading">无法加载题库索引：${escapeHtml(err.message)}</p>`;
    }
  }

  init();
})();
