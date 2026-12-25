/* ============================================================
   الصفحات تُبنى من data/posts.js
   كل صفحة ملف HTML صغير يشير إلى هنا، وهذا الملف يملأ الترويسة
   والقائمة والتذييل بحسب data-page على body.
   ============================================================ */

(function () {
  'use strict';

  var META = window.BLOG_META || { name: '', tagline: '', year: '' };
  var SECTIONS = window.BLOG_SECTIONS || [];
  var POSTS = window.BLOG_POSTS || [];

  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  /* ------------------------------------------------------- أدوات صغيرة */

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&]*)').exec(location.search);
    if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return m[1]; }
  }

  function dateOf(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return { text: String(iso || '') };
    return { text: (+p[2]) + ' ' + (MONTHS[(+p[1]) - 1] || '') + ' ' + p[0] };
  }

  function sectionOf(id) {
    for (var i = 0; i < SECTIONS.length; i++) {
      if (SECTIONS[i].id === id) return SECTIONS[i];
    }
    return { id: id, label: id, desc: '' };
  }

  function plural(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + few;
    return n + ' ' + many;
  }

  function postsWord(n) {
    return plural(n, 'نص واحد', 'نصان', 'نصوص', 'نصًا');
  }

  function postById(id) {
    for (var i = 0; i < POSTS.length; i++) {
      if (POSTS[i].id === id) return POSTS[i];
    }
    return null;
  }

  function sorted() {
    return POSTS.slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });
  }

  /* --------------------------------------------------------- قطع الواجهة */

  var MARK = '<svg class="brand-mark" viewBox="0 0 24 24" aria-hidden="true">' +
    '<path d="M12 2.4 13.7 10.3 21.6 12 13.7 13.7 12 21.6 10.3 13.7 2.4 12 10.3 10.3Z" ' +
    'fill="#9A4E32" opacity=".85"/></svg>';

  function header(active) {
    var nav = SECTIONS.map(function (s) {
      var cur = s.id === active ? ' aria-current="page"' : '';
      return '<a href="section.html?s=' + encodeURIComponent(s.id) + '"' + cur + '>' +
        (s.ltr ? '<span class="latin">' + esc(s.label) + '</span>' : esc(s.label)) + '</a>';
    }).join('');

    return '<header class="masthead">' +
      '<div class="brand-row">' +
        '<a class="brand" href="index.html">' + esc(META.name) + '<small>' + esc(META.tagline) + '</small></a>' +
        MARK +
      '</div>' +
      '<nav class="nav">' + nav + '</nav>' +
    '</header>';
  }

  function footer() {
    return '<footer class="site-footer">' +
      '<span>© ' + esc(META.year) + ' ' + esc(META.name) + '</span>' +
    '</footer>';
  }

  function tagPills(tags) {
    if (!tags || !tags.length) return '';
    return '<div class="tags">' + tags.map(function (t) {
      return '<a class="tag" dir="auto" href="tag.html?t=' + encodeURIComponent(t) + '">#' + esc(t) + '</a>';
    }).join('') + '</div>';
  }

  function postItem(p) {
    var sec = sectionOf(p.section);
    var isEn = p.section === 'english' || p.lang === 'en';
    return '<li class="post-item">' +
      '<div class="post-meta">' +
        '<a class="sec" href="section.html?s=' + encodeURIComponent(p.section) + '">' +
          (sec.ltr ? '<span class="latin">' + esc(sec.label) + '</span>' : esc(sec.label)) + '</a>' +
        '<span class="dot">·</span>' +
        '<time datetime="' + esc(p.date) + '">' + dateOf(p.date).text + '</time>' +
      '</div>' +
      '<h2 class="post-title' + (isEn ? ' ltr' : '') + '">' +
        '<a href="post.html?p=' + encodeURIComponent(p.id) + '">' + esc(p.title) + '</a></h2>' +
      '<p class="excerpt' + (isEn ? ' ltr' : '') + '">' + esc(p.excerpt || '') + '</p>' +
      tagPills(p.tags) +
    '</li>';
  }

  function postList(list) {
    if (!list.length) return '<p class="empty">لا يوجد شيء هنا بعد.</p>';
    return '<ul class="posts">' + list.map(postItem).join('') + '</ul>';
  }

  function sectionCards() {
    var counts = {};
    POSTS.forEach(function (p) { counts[p.section] = (counts[p.section] || 0) + 1; });

    return '<ul class="sections">' + SECTIONS.map(function (s) {
      return '<li>' +
        '<a class="section-card" href="section.html?s=' + encodeURIComponent(s.id) + '">' +
          '<span class="sc-text">' +
            '<span class="sc-name' + (s.ltr ? ' ltr' : '') + '">' + esc(s.label) + '</span>' +
            '<span class="sc-desc" dir="auto">' + esc(s.desc || '') + '</span>' +
          '</span>' +
          '<span class="sc-count">' + postsWord(counts[s.id] || 0) + '</span>' +
        '</a>' +
      '</li>';
    }).join('') + '</ul>';
  }

  /* ------------------------------------------------------------- الصفحات */

  function pageHome() {
    var all = sorted();
    return '<p class="intro">' + esc(META.intro || '') + '</p>' +
      sectionCards() +
      '<div class="list-head"><h1>أحدث النصوص</h1><span class="count">' + postsWord(all.length) + '</span></div>' +
      postList(all);
  }

  function pageSection() {
    var id = param('s');
    var sec = sectionOf(id);
    var list = sorted().filter(function (p) { return p.section === id; });

    return '<section class="page-head">' +
        '<h1 class="page-title' + (sec.ltr ? ' ltr' : '') + '">' + esc(sec.label) + '</h1>' +
        '<p class="page-sub"' + (sec.ltr ? ' dir="ltr"' : '') + '>' + esc(sec.desc || '') + '</p>' +
      '</section>' +
      '<div class="list-head"><h1>كل النصوص</h1><span class="count">' + postsWord(list.length) + '</span></div>' +
      postList(list);
  }

  function pageTag() {
    var t = param('t');
    var list = sorted().filter(function (p) {
      return (p.tags || []).indexOf(t) !== -1;
    });

    return '<section class="page-head">' +
        '<p class="kicker">وسم</p>' +
        '<h1 class="page-title">#' + esc(t) + '</h1>' +
        '<p class="page-sub">' +
          (list.length ? postsWord(list.length) + ' تحت هذا الوسم، الأحدث أولًا.'
                       : 'لا نصوص تحت هذا الوسم بعد.') +
        '</p>' +
      '</section>' +
      postList(list);
  }

  function pagePost() {
    var p = postById(param('p'));
    if (!p) {
      return '<p class="empty">لم أجد هذا النص. ربما تغيّر رابطه.</p>' +
        '<p style="text-align:center"><a class="back-link" href="index.html">العودة إلى الرئيسية</a></p>';
    }

    var sec = sectionOf(p.section);
    var isEn = p.section === 'english' || p.lang === 'en';

    return '<a class="back-link" href="section.html?s=' + encodeURIComponent(p.section) + '">' +
        (sec.ltr ? '<span class="latin">' + esc(sec.label) + '</span>' : 'رجوع إلى ' + esc(sec.label)) + '</a>' +
      '<article>' +
        '<header class="post-head">' +
          '<div class="post-meta"><time datetime="' + esc(p.date) + '">' + dateOf(p.date).text + '</time></div>' +
          '<h1' + (isEn ? ' class="ltr"' : '') + '>' + esc(p.title) + '</h1>' +
          tagPills(p.tags) +
        '</header>' +
        '<div class="prose' + (isEn ? ' ltr' : '') + '"' + (isEn ? ' lang="en"' : '') + '>' +
          (p.body || '') +
        '</div>' +
      '</article>';
  }

  /* -------------------------------------------------------------- التشغيل */

  var page = document.body.getAttribute('data-page') || 'home';
  var head = document.getElementById('site-header');
  var foot = document.getElementById('site-footer');
  var app = document.getElementById('app');

  if (head) head.innerHTML = header(page === 'section' ? param('s') : '');
  if (foot) foot.innerHTML = footer();

  var render = { home: pageHome, section: pageSection, post: pagePost, tag: pageTag }[page];
  if (app && render) app.innerHTML = render();
})();
