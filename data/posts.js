/* ============================================================
   محتوى الموقع
   كل نص كائن في هذه القائمة، والصفحات تُبنى منها.
   الحقول: id, section, title, date, tags, excerpt, body, attachments
   ============================================================ */

window.BLOG_META = {
  name: 'عبدالرحمن حميدة',
  tagline: 'أكتب، أترجم، وأقرأ',
  intro: 'أكتب هنا ما أقرأه وأترجمه، وأحتفظ بنصوصي بالإنجليزية. مكان شخصي، لا جدول نشر ولا اشتراك.',
  year: 2026
};

window.BLOG_SECTIONS = [
  {
    id: 'translations',
    label: 'ترجمات',
    desc: 'نصوص أنقلها إلى العربية، بتصرّف يخدم المعنى لا الحرف.'
  },
  {
    id: 'writing',
    label: 'كتابات',
    desc: 'مقالات وخواطر، أكثرها عن القراءة والانتظار والأشياء الصغيرة.'
  },
  {
    id: 'english',
    label: 'Writings in English',
    ltr: true,
    desc: 'Notes I write in English, mostly about language and learning.'
  }
];

window.BLOG_POSTS = [
  {
    id: 'kitaba-bati',
    section: 'translations',
    title: 'الكتابة كفعلٍ بطيء',
    date: '2026-12-18',
    tags: ['ترجمة', 'الكتابة', 'تأملات'],
    excerpt: 'الكتابة ليست نقلًا لما نعرفه، بل الطريقة التي نعرف بها ما لم نكن نعرفه بعد.',
    body: `
<p>في كل مرة أجلس فيها لأكتب، أكتشف أنني لا أعرف ما أريد قوله إلا بعد أن أقوله. الفكرة التي تبدو واضحة قبل السطر الأول تصير شيئًا آخر عند السطر الثالث، وهذا التحول ليس عيبًا في الكتابة، بل هو عملها الحقيقي.</p>
<p>لذلك تبدو لي الكتابة السريعة خدعةً صغيرة يمارسها المرء على نفسه: يكتب لينتهي، لا ليفهم. أما الكتابة البطيئة فتمنحه مسافةً قصيرة بينه وبين ما يعتقده، <strong>وهذه المسافة هي المكان الوحيد الذي يحدث فيه التفكير</strong>.</p>
<h2>البطء ليس ترفًا</h2>
<p>نحن نتعلم منذ الصغر أن الإنجاز يُقاس بما يُنجَز، فتصبح السرعة قيمةً في ذاتها. لكن في الكتابة، السرعة تُنتج جملةً تعرف طريقها مسبقًا، جملةً تكرّر ما قيل لها أن تقوله. البطء وحده هو ما يسمح لجملة غريبة أن تظهر، جملة لم تكن في الخطة.</p>
<blockquote>الجملة التي تُكتب على عجل تصل إلى القارئ قبلك، فتحكم عليك قبل أن تحكم على نفسك.</blockquote>
<p>ولستُ أدعو إلى التلكؤ. أدعو إلى أن يُعطى النص ما يستحقه من وقت، وأن يُقرأ بصوت منخفض قبل أن يُسلَّم. هناك فرق بين من يكتب ليُنشر ومن يكتب ليعرف ماذا يعتقد، و<mark>الفرق كله يظهر في السطر الأخير</mark>.</p>
<p>وهذا ما أعجبني في النص الأصلي الذي أترجمه هنا: صاحبه لا يحاول أن يقنعك بشيء، بل يتركك تراقب كيف يتشكّل رأيه على الورق. <span class="c-terra">الترجمة في هذه الحالة لا تنقل معنى، بل تنقل ترددًا</span>، وهذا أصعب ما في المهنة.</p>
<p class="demo-note">نصٌّ تجريبيّ للمعاينة. الترجمة المنشورة هنا مختصرة، والنص الأصلي مرفق للاطّلاع.</p>
`,
    font: 'naskh',
    lang: 'ar',
    attachments: [
      { type: 'image', name: 'صفحة من دفتر القراءة.svg', size: '1 KB', url: 'media/notebook.svg' },
      { type: 'audio', name: 'قراءة صوتية للفقرة الأولى.mp3', size: '28 KB', url: 'media/qiraa.mp3' },
      { type: 'file', name: 'النص الأصلي.pdf', size: '37 KB', url: 'media/matn-asli.pdf' }
    ]
  },
  {
    id: 'qiraa-zaman-dai',
    section: 'writing',
    title: 'عن القراءة في زمنٍ ضائع',
    date: '2026-12-11',
    tags: ['قراءة', 'فلسفة', 'يوميات'],
    excerpt: 'لم أعد أقرأ لأصل إلى آخر صفحة، بل لأقيم في منتصفها قليلًا.',
    body: `
<p>كنت أظن أن القراءة طريق: تبدأ من الغلاف وتنتهي بالغلاف الآخر، وما بينهما عقبة يجب أن تُقطَع. ثم لاحظت أنني أتذكر من الكتب ما لم أُكمله، وأنني نسيت أكثر ما أتممته. تغيّر عندي تعريف القراءة بعد ذلك.</p>
<p>صارت القراءة عندي إقامةً قصيرة في مكان لم أختره. تقرأ عشرين صفحة، ثم ترفع رأسك، ثم تعود إلى الصفحة السابعة لأن جملةً هناك لم تنتهِ في ذهنك. هذا ليس تشتتًا، هذا هو العمل نفسه.</p>
<h2>القراءة كبطء</h2>
<p>في زمنٍ يُقاس فيه كل شيء بالكم، تصبح القراءة البطيئة نوعًا من العصيان الصغير. تقرأ كتابًا واحدًا في شهر، ويعود عليك أكثر مما يعود على من قرأ عشرة. ليس لأنك أذكى، بل لأنك سمحت للنص أن يعمل فيك.</p>
<blockquote>بعض الكتب لا تُقرأ، بل تُسكن.</blockquote>
<p>ولستُ أدّعي أنني وصلت إلى ذلك. أكثر ما أقرأه ما زال سريعًا، وأشعر بعد كل كتاب بأنني أخذت منه عنوانه لا أكثر. لكنني صرت أُبقي على الطاولة كتابًا واحدًا لا أستعجل إنهاءه، <strong>كتابًا أقرأ فيه صفحتين ثم أتوقف لأفكر</strong>، وهذا وحده غيّر علاقتي بالورق.</p>
<p>والمفارقة أنني بدأت أفهم النصوص القديمة أكثر حين توقفت عن محاولة فهمها كاملة. صارت الجملة الغامضة تدعو للجلوس، لا للاستفسار. <span class="c-green">الغموض ليس عيبًا في النص، أحيانًا هو مكانه</span>.</p>
<p>هذه الصفحة ليست نصيحة. هي ملاحظة أكتبها لنفسي قبل أن أنساها: <mark>لم يفت الوقت على القراءة البطيئة، لكنه سيفوت إن ظللت أنتظر الوقت المناسب لها</mark>.</p>
<p class="demo-note">نصٌّ تجريبيّ للمعاينة.</p>
`,
    font: 'naskh',
    lang: 'ar'
  },
  {
    id: 'quiet-hours',
    section: 'english',
    title: 'The Quiet Hours of a Second Language',
    date: '2026-12-04',
    tags: ['English', 'language', 'learning'],
    excerpt: 'What I learned about English from the hours nobody counts: the slow reading, the wrong sentences, the listening in the dark.',
    body: `
<p>I used to measure my English by the number of words I knew. Then I spent an evening with someone who spoke it badly and was understood completely, and I understood that my list of words was not the thing I was looking for.</p>
<p>What changed my English was not a course. It was the quiet hours: reading one page twice, writing a paragraph and deleting it, listening to a voice at night with the screen off and letting the meaning arrive late, without the help of subtitles.</p>
<h2>The wrong sentence is the lesson</h2>
<p>Every sentence I got wrong in front of another person taught me more than ten correct ones I wrote alone. Being wrong out loud is a small humiliation with a long benefit. I still get tenses wrong when I speak quickly, and I have decided that this is an acceptable price for speaking at all.</p>
<blockquote>A language is not a subject you finish. It is a room you keep rearranging.</blockquote>
<p>I read slowly in English, and for a long time I was embarrassed by that. Now I think slowness is the whole point: it is the only speed at which I can hear the difference between what a writer said and what I expected them to say.</p>
<p>So this section is not a place for polished essays. It is where I keep the notes I write in my second language, with the mistakes left where they fell.</p>
<p class="demo-note">A demo post for the preview.</p>
`,
    font: 'naskh',
    lang: 'en'
  },
  {
    id: 'thalatha-kutub',
    section: 'writing',
    title: 'ثلاثة كتب علّمتني الانتظار',
    date: '2026-11-27',
    tags: ['كتب', 'قراءة', 'تأملات'],
    excerpt: 'ليست الكتب التي أعطتني إجابات، بل التي جعلتني أحتمل غيابها.',
    body: `
<p>هناك كتب تقرأها فتشعر أنك أنهيت مهمة، وهناك كتب تنتهي منها فتكتشف أنك بدأت للتو. الثلاثة التي أفكر فيها هنا ليست من النوع الأول.</p>
<h3>الأول: كتاب لم أفهمه</h3>
<p>قرأته في السادسة عشرة ولم أفهم نصفه، وأعدت قراءته بعد سنتين ففهمت النصف الآخر. لم يتغير الكتاب، تغيّر من كان يقرأه. منذ ذلك الحين لم أعد أشعر بالخجل من كتاب لا أفهمه؛ صار ذلك سببًا كافيًا لقراءته.</p>
<h3>الثاني: كتاب توقفت عنه</h3>
<p>تركته بعد مئة صفحة، وعدت إليه بعد سنة فوجدته سهلًا. هذا علمني أن بعض الكتب تُقرأ في وقتها، وأن إجبار نفسك على كتاب في توقيت خاطئ يشبه إجبار باب على فتحٍ لم يجهز بعد.</p>
<h3>الثالث: كتاب أعدت قراءته</h3>
<p>قرأته ثلاث مرات، وفي كل مرة كان يبدو كتابًا آخر. <strong>هذا هو أفضل تعريف عرفته للأدب: النص الذي لا ينتهي بانتهاء صفحاته</strong>.</p>
<p>ما يجمع هذه الثلاثة ليس موضوعها، بل أنها فرضت عليّ انتظارًا. <mark>الكتاب الجيد لا يمنحك ما تريد في الوقت الذي تريده</mark>، وهذا في رأيي أعلى ما يمكن أن يفعله كتاب.</p>
<p class="demo-note">نصٌّ تجريبيّ للمعاينة.</p>
`,
    font: 'naskh',
    lang: 'ar'
  },
  {
    id: 'منشور-تجريبي-zxpks',
    section: 'writing',
    title: 'منشور تجريبي بعد التعديل',
    date: '2026-12-25',
    tags: ['اختبار'],
    excerpt: 'هذا نص مكتوب من اللوحة لاختبار النشر، وسيُحذف بعد قليل.',
    body: `
<p>هذا نص مكتوب من اللوحة لاختبار النشر، وسيُحذف بعد قليل.</p>
`,
    font: 'naskh',
    lang: 'ar'
  }
];
