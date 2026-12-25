/* ============================================================
   بطاقة المشاركة
   صفحة صغيرة لكل نص في p/، تحمل وسوم المشاركة في رأسها.
   تُبنى من data/posts.js عند النشر، ويعمل هذا الملف في المتصفح
   وفي node (يستخدمه tools/share-build.js).
   ============================================================ */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BlogShare = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var SITE = 'https://avax43.github.io/Blig/';
  var DEFAULT_IMAGE = SITE + 'media/share.png';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* صيغ الصور التي تعرضها معاينات واتساب وتيليجرام. svg لا تصلح. */
  var SHAREABLE = /\.(png|jpe?g|webp|gif)$/i;

  /* أول صورة في المرفقات تصلح للمعاينة، وإلا الصورة الافتراضية */
  function imageFor(post) {
    var atts = (post && post.attachments) || [];
    for (var i = 0; i < atts.length; i++) {
      var a = atts[i];
      if (a && a.type === 'image' && a.url && SHAREABLE.test(String(a.url))) {
        return SITE + String(a.url).replace(/^\.?\//, '');
      }
    }
    return DEFAULT_IMAGE;
  }

  function pathFor(post) { return 'p/' + post.id + '.html'; }
  function urlFor(post) { return SITE + pathFor(post); }

  function stubHtml(post) {
    var url = urlFor(post);
    var desc = String(post.excerpt || '');
    var title = post.title + ' · Blig';
    var out = [
      '<!DOCTYPE html>',
      '<html lang="ar" dir="rtl">',
      '<head>',
      '<base href="../">',
      '<meta charset="utf-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1">',
      '<meta name="theme-color" content="#FBF7F0">',
      '<title>' + esc(title) + '</title>',
      '<meta name="description" content="' + esc(desc) + '">',
      '<link rel="canonical" href="' + esc(url) + '">',
      '<meta property="og:type" content="article">',
      '<meta property="og:site_name" content="Blig">',
      '<meta property="og:title" content="' + esc(post.title) + '">',
      '<meta property="og:description" content="' + esc(desc) + '">',
      '<meta property="og:url" content="' + esc(url) + '">',
      '<meta property="og:image" content="' + esc(imageFor(post)) + '">',
      '<meta property="og:image:alt" content="' + esc(post.title) + '">',
      '<meta property="article:published_time" content="' + esc(post.date) + '">',
      '<meta name="twitter:card" content="summary_large_image">',
      '<link rel="stylesheet" href="assets/style.css">',
      '</head>',
      '<body data-page="post" data-post="' + esc(post.id) + '">',
      '',
      '<div id="site-header"></div>',
      '<main id="app"></main>',
      '<div id="site-footer"></div>',
      '',
      '<script src="data/posts.js"></script>',
      '<script src="assets/app.js"></script>',
      '</body>',
      '</html>',
      ''
    ];
    return out.join('\n');
  }

  function stubs(posts) {
    return (posts || []).map(function (p) {
      return { path: pathFor(p), html: stubHtml(p) };
    });
  }

  return {
    site: SITE,
    defaultImage: DEFAULT_IMAGE,
    imageFor: imageFor,
    pathFor: pathFor,
    urlFor: urlFor,
    stubHtml: stubHtml,
    stubs: stubs
  };
});
