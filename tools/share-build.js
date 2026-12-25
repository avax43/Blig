#!/usr/bin/env node
/* يبني صفحة p/<id>.html لكل نص، ويحذف صفحات النصوص التي لم تعد. */
const fs = require('fs');
const path = require('path');
const share = require('../assets/share.js');

const root = path.join(__dirname, '..');
const holder = {};
new Function('window', fs.readFileSync(path.join(root, 'data/posts.js'), 'utf8'))(holder);
const posts = holder.BLOG_POSTS || [];

const dir = path.join(root, 'p');
fs.mkdirSync(dir, { recursive: true });

const keep = new Set();
for (const p of posts) {
  const file = path.join(root, share.pathFor(p));
  fs.writeFileSync(file, share.stubHtml(p));
  keep.add(path.basename(file));
}
for (const f of fs.readdirSync(dir)) {
  if (!keep.has(f)) fs.unlinkSync(path.join(dir, f));
}
console.log(posts.length + ' pages in p/');
