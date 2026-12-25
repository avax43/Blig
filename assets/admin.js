/* ==========================================================================
   لوحة النشر
   الرمز (token) يُحفظ في هذا المتصفح، ويُستخدم للقراءة من المستودع والكتابة
   فيه لاحقًا. لا شيء يُرسل إلى غير api.github.com.
   ========================================================================== */

(function () {
  'use strict';

  var REPO = 'avax43/Blig';
  var TOKEN_KEY = 'blig.token';
  var DRAFT_KEY = 'blig.draft';

  var SECTIONS = window.BLOG_SECTIONS || [];
  var POSTS = window.BLOG_POSTS || [];

  var state = {
    token: '',
    tags: [],
    attachments: [],
    font: 'naskh',
    editingId: null
  };

  function $(id) { return document.getElementById(id); }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  }

  function dateText(iso) {
    var p = String(iso || '').split('-');
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
                  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    if (p.length !== 3) return iso || '';
    return (+p[2]) + ' ' + (months[(+p[1]) - 1] || '') + ' ' + p[0];
  }

  function sectionLabel(id) {
    for (var i = 0; i < SECTIONS.length; i++) {
      if (SECTIONS[i].id === id) return SECTIONS[i].label;
    }
    return id;
  }

  function slug(title) {
    var s = String(title || '').toLowerCase()
      .replace(/[^a-z0-9\u0621-\u064A\s-]/g, '')
      .trim().replace(/\s+/g, '-').slice(0, 40);
    return (s || 'post') + '-' + Date.now().toString(36).slice(-5);
  }

  var toastTimer;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('on'); }, 2800);
  }

  function humanSize(bytes) {
    if (!bytes) return '0 KB';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  function typeOf(file) {
    var mime = file.type || '';
    if (mime.indexOf('image') === 0) return 'image';
    if (mime.indexOf('audio') === 0) return 'audio';
    return 'file';
  }

  function youtubeId(url) {
    var m = String(url || '').match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/
    );
    return m ? m[1] : '';
  }

  /* ------------------------------------------------------------- GitHub */

  function api(method, path, body) {
    var opts = {
      method: method,
      headers: {
        'Authorization': 'Bearer ' + state.token,
        'Accept': 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      cache: 'no-store'
    };
    if (body) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
    return fetch('https://api.github.com' + path, opts).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        if (!res.ok) {
          var err = new Error((data && data.message) || ('HTTP ' + res.status));
          err.status = res.status;
          err.data = data;
          throw err;
        }
        return data;
      });
    });
  }

  function b64utf8(text) {
    var bytes = new TextEncoder().encode(text);
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function unb64utf8(b64) {
    var bin = atob(String(b64 || '').replace(/\s/g, ''));
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function bytesToB64(buffer) {
    var bytes = new Uint8Array(buffer);
    var bin = '';
    for (var i = 0; i < bytes.length; i += 0x8000) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    }
    return btoa(bin);
  }

  /* التزام واحد يحمل عدة ملفات: صورة أو صوت أو نص. */
  function commitFiles(files, message, attempt) {
    attempt = attempt || 0;
    var headSha, baseTree;

    return api('GET', '/repos/' + REPO + '/git/ref/heads/main')
      .then(function (ref) {
        headSha = ref.object.sha;
        return api('GET', '/repos/' + REPO + '/git/commits/' + headSha);
      })
      .then(function (commit) {
        baseTree = commit.tree.sha;
        return files.reduce(function (chain, f) {
          return chain.then(function (entries) {
            if (f.del) {
              entries.push({ path: f.path, mode: '100644', type: 'blob', sha: null });
              return entries;
            }
            return api('POST', '/repos/' + REPO + '/git/blobs', {
              content: f.b64,
              encoding: 'base64'
            }).then(function (blob) {
              entries.push({ path: f.path, mode: '100644', type: 'blob', sha: blob.sha });
              return entries;
            });
          });
        }, Promise.resolve([]));
      })
      .then(function (entries) {
        return api('POST', '/repos/' + REPO + '/git/trees', {
          base_tree: baseTree,
          tree: entries
        });
      })
      .then(function (tree) {
        return api('POST', '/repos/' + REPO + '/git/commits', {
          message: message,
          tree: tree.sha,
          parents: [headSha]
        });
      })
      .then(function (commit) {
        return api('PATCH', '/repos/' + REPO + '/git/refs/heads/main', { sha: commit.sha })
          .then(function () { return commit; });
      })
      .catch(function (err) {
        if (attempt < 1 && (err.status === 409 || err.status === 422)) {
          var retry = err.status === 422
            ? files.filter(function (f) { return !f.del; })
            : files;
          return commitFiles(retry, message, attempt + 1);
        }
        throw err;
      });
  }

  function readPostsFile() {
    return api('GET', '/repos/' + REPO + '/contents/data/posts.js').then(function (res) {
      var text = unb64utf8(res.content);
      var holder = {};
      new Function('window', text)(holder);
      return {
        meta: holder.BLOG_META || window.BLOG_META,
        sections: holder.BLOG_SECTIONS || SECTIONS,
        posts: holder.BLOG_POSTS || []
      };
    });
  }

  /* الملف يُكتب بصيغة مقروءة، كما لو كُتب بيد */
  function q(str) {
    return "'" + String(str == null ? '' : str)
      .replace(/\\/g, '\\\\')
      .replace(/'/g, "\\'")
      .replace(/\n/g, '\\n') + "'";
  }

  function serialize(data) {
    var out = [];
    out.push('/* ============================================================');
    out.push('   محتوى الموقع');
    out.push('   كل نص كائن في هذه القائمة، والصفحات تُبنى منها.');
    out.push('   الحقول: id, section, title, date, tags, excerpt, body, attachments');
    out.push('   ============================================================ */');
    out.push('');
    out.push('window.BLOG_META = {');
    out.push('  name: ' + q(data.meta.name) + ',');
    out.push('  tagline: ' + q(data.meta.tagline) + ',');
    if (data.meta.intro) out.push('  intro: ' + q(data.meta.intro) + ',');
    out.push('  year: ' + (data.meta.year || new Date().getFullYear()));
    out.push('};');
    out.push('');
    out.push('window.BLOG_SECTIONS = [');
    data.sections.forEach(function (sec, i) {
      out.push('  {');
      out.push('    id: ' + q(sec.id) + ',');
      out.push('    label: ' + q(sec.label) + ',');
      if (sec.ltr) out.push('    ltr: true,');
      out.push('    desc: ' + q(sec.desc || ''));
      out.push('  }' + (i < data.sections.length - 1 ? ',' : ''));
    });
    out.push('];');
    out.push('');
    out.push('window.BLOG_POSTS = [');
    data.posts.forEach(function (p, i) {
      out.push('  {');
      out.push('    id: ' + q(p.id) + ',');
      out.push('    section: ' + q(p.section) + ',');
      out.push('    title: ' + q(p.title) + ',');
      out.push('    date: ' + q(p.date) + ',');
      out.push('    tags: [' + (p.tags || []).map(q).join(', ') + '],');
      out.push('    excerpt: ' + q(p.excerpt || '') + ',');
      out.push('    body: `');
      out.push(String(p.body || '').replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${').trim());
      out.push('`,');
      out.push('    font: ' + q(p.font || 'naskh') + ',');
      out.push('    lang: ' + q(p.lang || (p.section === 'english' ? 'en' : 'ar')) +
        ((p.attachments && p.attachments.length) ? ',' : ''));
      if (p.attachments && p.attachments.length) {
        out.push('    attachments: [');
        p.attachments.forEach(function (a, j) {
          out.push('      { type: ' + q(a.type) + ', name: ' + q(a.name) +
            ', size: ' + q(a.size || '') + ', url: ' + q(a.url || '') + ' }' +
            (j < p.attachments.length - 1 ? ',' : ''));
        });
        out.push('    ]');
      }
      out.push('  }' + (i < data.posts.length - 1 ? ',' : ''));
    });
    out.push('];');
    out.push('');
    return out.join('\n');
  }

  /* ------------------------------------------------------------- البوابة */

  function openPanel() {
    $('gate').hidden = true;
    $('panel').hidden = false;
    startPanel();
  }

  function showGate(message) {
    $('panel').hidden = true;
    $('gate').hidden = false;
    if (message) {
      $('gate-error').textContent = message;
      $('gate-error').hidden = false;
    }
    $('token').focus();
  }

  function checkToken(token) {
    state.token = token;
    return api('GET', '/user').then(function (user) {
      try { localStorage.setItem(TOKEN_KEY, token); } catch (e) {}
      toast('متصل بـ ' + user.login);
      openPanel();
    });
  }

  function wireGate() {
    $('gate-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var token = $('token').value.trim();
      if (!token) return;
      $('gate-btn').disabled = true;
      $('gate-btn').textContent = 'جارٍ التحقق…';
      $('gate-error').hidden = true;
      checkToken(token).catch(function (err) {
        $('gate-error').textContent = err.status === 401
          ? 'الرمز غير صحيح.'
          : 'تعذّر التحقق: ' + err.message;
        $('gate-error').hidden = false;
      }).then(function () {
        $('gate-btn').disabled = false;
        $('gate-btn').textContent = 'دخول';
      });
    });
  }

  /* ------------------------------------------------------- قائمة النصوص */

  function renderList() {
    var rows = $('post-rows');
    if (!POSTS.length) {
      rows.innerHTML = '<p class="save-note">لا نصوص بعد.</p>';
      return;
    }

    var sorted = POSTS.slice().sort(function (a, b) {
      return String(b.date || '').localeCompare(String(a.date || ''));
    });

    rows.innerHTML = sorted.map(function (p) {
      return '<div class="post-row">' +
        '<span class="pr-text">' +
          '<span class="pr-title" dir="auto">' + esc(p.title) + '</span>' +
          '<span class="pr-meta">' + esc(sectionLabel(p.section)) + ' · ' + dateText(p.date) + '</span>' +
        '</span>' +
        '<button class="btn" type="button" data-edit="' + esc(p.id) + '">تعديل</button>' +
        '<button class="btn btn-danger" type="button" data-del="' + esc(p.id) + '">حذف</button>' +
      '</div>';
    }).join('');

    rows.querySelectorAll('[data-edit]').forEach(function (b) {
      b.addEventListener('click', function () {
        loadPost(b.getAttribute('data-edit'));
      });
    });

    rows.querySelectorAll('[data-del]').forEach(function (b) {
      b.addEventListener('click', function () {
        deletePost(b.getAttribute('data-del'));
      });
    });
  }

  /* ------------------------------------------------------------ المحرر */

  function setFont(font) {
    state.font = font;
    $('tb-font').value = font;
    $('editor').setAttribute('data-font', font);
  }

  function renderTags() {
    var wrap = $('tag-wrap');
    var input = $('f-tag');
    wrap.querySelectorAll('.chip').forEach(function (c) { c.remove(); });
    state.tags.forEach(function (t, i) {
      var chip = document.createElement('span');
      chip.className = 'chip';
      chip.setAttribute('dir', 'auto');
      chip.innerHTML = '#' + esc(t) + '<button type="button" aria-label="حذف">×</button>';
      chip.querySelector('button').addEventListener('click', function () {
        state.tags.splice(i, 1);
        renderTags();
      });
      wrap.insertBefore(chip, input);
    });
  }

  function wireTags() {
    var input = $('f-tag');
    function add() {
      var v = input.value.trim().replace(/^#/, '');
      if (!v) return;
      if (state.tags.indexOf(v) === -1) state.tags.push(v);
      input.value = '';
      renderTags();
    }
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ',' || e.key === '،') {
        e.preventDefault();
        add();
      }
      if (e.key === 'Backspace' && !input.value && state.tags.length) {
        state.tags.pop();
        renderTags();
      }
    });
    input.addEventListener('blur', add);
  }

  function wireToolbar() {
    var editor = $('editor');

    try { document.execCommand('styleWithCSS', false, true); } catch (e) {}

    document.querySelectorAll('.toolbar button, .toolbar select').forEach(function (b) {
      b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    });

    document.querySelectorAll('[data-cmd]').forEach(function (b) {
      b.addEventListener('click', function () {
        editor.focus();
        try { document.execCommand(b.getAttribute('data-cmd'), false, null); } catch (e) {}
        countWords();
      });
    });

    document.querySelectorAll('[data-block]').forEach(function (b) {
      b.addEventListener('click', function () {
        editor.focus();
        try { document.execCommand('formatBlock', false, '<' + b.getAttribute('data-block') + '>'); } catch (e) {}
        countWords();
      });
    });

    document.querySelectorAll('[data-color]').forEach(function (b) {
      b.addEventListener('click', function () {
        editor.focus();
        try { document.execCommand('foreColor', false, b.getAttribute('data-color')); } catch (e) {}
      });
    });

    document.querySelectorAll('[data-mark]').forEach(function (b) {
      b.addEventListener('click', function () {
        editor.focus();
        var c = b.getAttribute('data-mark');
        try {
          if (!document.execCommand('hiliteColor', false, c)) {
            document.execCommand('backColor', false, c);
          }
        } catch (e) {}
      });
    });

    $('tb-font').addEventListener('change', function () {
      setFont(this.value);
    });

    editor.addEventListener('input', countWords);
  }

  function countWords() {
    var text = ($('editor').innerText || '').trim();
    var n = text ? text.split(/\s+/).length : 0;
    $('word-count').textContent = n + ' كلمة';
    return n;
  }

  function renderAtts() {
    var box = $('att-rows');
    box.innerHTML = '';

    state.attachments.forEach(function (a, i) {
      var label = a.type === 'image' ? 'IMG' : a.type === 'audio' ? 'AUD'
                : a.type === 'video' ? 'VID'
                : (String(a.name || '').split('.').pop() || 'FILE').toUpperCase().slice(0, 4);
      var row = document.createElement('div');
      row.className = 'att-row';
      row.innerHTML =
        '<span class="ico">' + esc(label) + '</span>' +
        '<span class="an"><b dir="auto">' + esc(a.name) + '</b><i>' + esc(a.size || '') + '</i></span>' +
        '<button class="rm" type="button" aria-label="حذف">×</button>';
      row.querySelector('.rm').addEventListener('click', function () {
        state.attachments.splice(i, 1);
        renderAtts();
      });
      box.appendChild(row);
    });
  }

  function wireFiles() {
    $('f-files').addEventListener('change', function (e) {
      var files = Array.prototype.slice.call(e.target.files || []);
      files.forEach(function (f) {
        if (f.size > 5 * 1024 * 1024) {
          toast('«' + f.name + '» أكبر من ٥ ميجا.');
          return;
        }
        state.attachments.push({
          type: typeOf(f),
          name: f.name,
          size: humanSize(f.size),
          bytes: f.size,
          file: f
        });
      });
      if (files.length) renderAtts();
      e.target.value = '';
    });

    $('btn-video').addEventListener('click', function () {
      var url = $('f-video').value.trim();
      if (!url) return;
      var id = youtubeId(url);
      if (!id) {
        toast('لم أتعرّف على رابط يوتيوب.');
        return;
      }
      state.attachments.push({
        type: 'video',
        name: 'فيديو يوتيوب',
        size: 'embed',
        url: 'https://www.youtube.com/watch?v=' + id
      });
      $('f-video').value = '';
      renderAtts();
      toast('أُضيف الفيديو.');
    });
  }

  /* ------------------------------------------------------ النموذج والحفظ */

  function collect() {
    var body = $('editor').innerHTML.trim();
    var text = ($('editor').innerText || '').replace(/\s+/g, ' ').trim();
    return {
      id: state.editingId || slug($('f-title').value),
      title: $('f-title').value.trim(),
      section: $('f-section').value,
      date: $('f-date').value || today(),
      tags: state.tags.slice(),
      excerpt: text.slice(0, 150) + (text.length > 150 ? '…' : ''),
      body: body,
      font: state.font,
      lang: $('f-section').value === 'english' ? 'en' : 'ar',
      attachments: state.attachments.map(function (a) {
        return {
          type: a.type,
          name: a.name,
          size: a.size || '',
          url: a.url || ''
        };
      })
    };
  }

  function validate(post) {
    if (!post.title) return 'العنوان مطلوب.';
    if (!post.body || post.body.replace(/<[^>]+>/g, '').trim().length < 20) return 'النص قصير جدًا.';
    return '';
  }

  function fill(post) {
    state.editingId = post.id || null;
    $('f-title').value = post.title || '';
    $('f-section').value = post.section || SECTIONS[0].id;
    $('f-date').value = post.date || today();
    state.tags = (post.tags || []).slice();
    setFont(post.font || 'naskh');
    $('editor').innerHTML = post.body || '';
    state.attachments = (post.attachments || []).map(function (a) {
      return { type: a.type, name: a.name, size: a.size, url: a.url };
    });
    renderTags();
    renderAtts();
    countWords();
    $('form-title').textContent = post.id ? 'تعديل: ' + (post.title || '') : 'نص جديد';
  }

  function loadPost(id) {
    for (var i = 0; i < POSTS.length; i++) {
      if (POSTS[i].id === id) {
        fill(POSTS[i]);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        toast('حُمّل النص في المحرر');
        return;
      }
    }
  }

  function resetForm() {
    state.editingId = null;
    fill({ title: '', body: '', section: SECTIONS[0].id, date: today(), tags: [], font: 'naskh' });
    $('form-title').textContent = 'نص جديد';
    $('save-state').textContent = '';
  }

  function saveDraft() {
    var post = collect();
    var err = validate(post);
    if (err) { toast(err); return; }
    post.savedAt = new Date().toISOString();
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(post));
      toast('حُفظت المسودة على هذا الجهاز.');
      $('save-state').textContent = 'مسودة محفوظة';
    } catch (e) {
      toast('تعذّر الحفظ: مساحة المتصفح ممتلئة.');
    }
  }

  function restoreDraft() {
    var raw = null;
    try { raw = localStorage.getItem(DRAFT_KEY); } catch (e) {}
    if (!raw) return;
    try {
      var d = JSON.parse(raw);
      if (d && (d.title || d.body)) {
        fill(d);
        $('save-state').textContent = 'استُرجعت المسودة المحفوظة';
      }
    } catch (e) {}
  }


  /* ------------------------------------------------------------- النشر */

  function extOf(name) {
    var m = String(name || '').match(/\.([A-Za-z0-9]{1,5})$/);
    return m ? '.' + m[1].toLowerCase() : '';
  }

  function setBusy(on, note) {
    $('btn-publish').disabled = on;
    $('btn-draft').disabled = on;
    $('btn-publish').textContent = on ? 'جارٍ النشر…' : 'نشر';
    $('publish-note').textContent = note ||
      'النشر يكتب النص في المستودع، ويحتاج نصف دقيقة ليظهر على الموقع.';
  }

  function publishPost() {
    var post = collect();
    var err = validate(post);
    if (err) { toast(err); return; }

    var isUpdate = !!state.editingId;
    setBusy(true, 'جارٍ رفع الملفات…');

    readPostsFile().then(function (data) {
      var files = [];
      var pending = state.attachments.filter(function (a) {
        return a.type !== 'video' && a.file && !a.url;
      });

      return pending.reduce(function (chain, a, i) {
        return chain.then(function () {
          return a.file.arrayBuffer().then(function (buf) {
            var path = 'media/' + post.id + '-' + (i + 1) + extOf(a.name);
            files.push({ path: path, b64: bytesToB64(buf) });
            a.url = path;
          });
        });
      }, Promise.resolve()).then(function () {
        post.attachments = state.attachments.map(function (a) {
          return { type: a.type, name: a.name, size: a.size || '', url: a.url || '' };
        });

        var idx = -1;
        for (var i = 0; i < data.posts.length; i++) {
          if (data.posts[i].id === post.id) { idx = i; break; }
        }
        if (idx >= 0) data.posts[idx] = post;
        else data.posts.push(post);

        files.push({ path: 'data/posts.js', b64: b64utf8(serialize(data)) });

        BlogShare.stubs(data.posts).forEach(function (s) {
          files.push({ path: s.path, b64: b64utf8(s.html) });
        });

        var message = (isUpdate ? 'Update: ' : 'Publish: ') + post.title;
        setBusy(true, 'جارٍ حفظ النص في المستودع…');
        return commitFiles(files, message).then(function (commit) {
          return { data: data, post: post, commit: commit };
        });
      });
    }).then(function (res) {
      window.BLOG_POSTS = res.data.posts;
      POSTS.length = 0;
      res.data.posts.forEach(function (p) { POSTS.push(p); });
      state.editingId = res.post.id;
      $('form-title').textContent = 'تعديل: ' + res.post.title;
      renderList();
      setBusy(false, 'نُشر. يظهر على الموقع خلال نصف دقيقة.');
      toast('نُشر النص. رقم الالتزام ' + res.commit.sha.slice(0, 7));
    }).catch(function (e) {
      setBusy(false);
      toast(e.status === 401 || e.status === 403
        ? 'الرمز لا يملك صلاحية الكتابة في المستودع.'
        : 'تعذّر النشر: ' + e.message);
    });
  }

  function deletePost(id) {
    var title = '';
    for (var i = 0; i < POSTS.length; i++) {
      if (POSTS[i].id === id) title = POSTS[i].title;
    }
    if (!title) return;
    if (!window.confirm('حذف «' + title + '»؟')) return;

    setBusy(true, 'جارٍ الحذف…');
    readPostsFile().then(function (data) {
      data.posts = data.posts.filter(function (p) { return p.id !== id; });
      return commitFiles(
        [
          { path: 'data/posts.js', b64: b64utf8(serialize(data)) },
          { path: BlogShare.pathFor({ id: id }), del: true }
        ],
        'Delete: ' + title
      ).then(function (commit) {
        return { data: data, commit: commit };
      });
    }).then(function (res) {
      window.BLOG_POSTS = res.data.posts;
      POSTS.length = 0;
      res.data.posts.forEach(function (p) { POSTS.push(p); });
      if (state.editingId === id) resetForm();
      renderList();
      setBusy(false, 'حُذف النص.');
      toast('حُذف النص. رقم الالتزام ' + res.commit.sha.slice(0, 7));
    }).catch(function (e) {
      setBusy(false);
      toast('تعذّر الحذف: ' + e.message);
    });
  }

  /* ------------------------------------------------------------ التشغيل */

  var started = false;
  function startPanel() {
    if (started) return;
    started = true;

    $('f-section').innerHTML = SECTIONS.map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(s.label) + '</option>';
    }).join('');
    $('f-date').value = today();

    renderList();
    wireTags();
    wireToolbar();
    wireFiles();
    renderTags();
    renderAtts();
    countWords();

    $('btn-publish').addEventListener('click', publishPost);
    $('btn-draft').addEventListener('click', saveDraft);
    $('btn-new').addEventListener('click', resetForm);
    $('btn-reset').addEventListener('click', function () {
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
      resetForm();
      toast('فُرّغ المحرر.');
    });
    $('btn-logout').addEventListener('click', function () {
      try { localStorage.removeItem(TOKEN_KEY); } catch (e) {}
      location.reload();
    });

    restoreDraft();
  }

  function boot() {
    wireGate();
    var saved = null;
    try { saved = localStorage.getItem(TOKEN_KEY); } catch (e) {}
    if (saved) {
      state.token = saved;
      openPanel();
    } else {
      showGate('');
    }
  }

  boot();
})();
