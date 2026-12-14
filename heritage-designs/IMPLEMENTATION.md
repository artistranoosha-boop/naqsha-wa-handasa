# نَقْشة وهندسة (الاسم السابق: مدار الهندسة التراثي) — معاينة الهوية والواجهات العامة

> سجلّ تاريخي لما نُفّذ في وقته. للوضع الحالي راجعي README.md.

## المنفذ
- الغلاف: عنوان جديد، كوكب تراثي، المعلمة والرفيق المختار، و«شمس».
- خريطة الكوكب: خمسة أسماء دروس فعلية خارج الرسم، وأرقام عربية، ومواضع ضغط على المحطات نفسها، وظهور علم فلسطين من بيانات الإنجاز الموجودة.
- كيف ألعب: ثلاث خطوات مصورة باتجاه RTL، مع صور شفافة منفصلة عن النص والأزرار. زر الكوكب للتنقل وزر الإعدادات لفتح اللوحة.
- لوحة إعدادات موحدة من الترويسة ومن داخل المساعدة، مع القراءة والصوت والخط والحجم والرفيق وثلاثة أنماط لونية وثلاثة مستويات للحركة وطريقة العرض. التلقائي هو الوضع الافتراضي.
- الإعدادات مشتركة بين الصفحة الرئيسية وأنشطة iframe بالمفتاح القديم نفسه؛ استعادة الإعدادات لا تحذف بيانات التقدم ولا تغيّر الرفيق المختار.
- خيارات الحركة: calm / reduced / off، مع ترحيل قيمة reduce القديمة والمحافظة على احترام تفضيل نظام التشغيل. إيقاف الحركة يوقف المؤثرات الزخرفية ولا يعطل الأدوات التعليمية.
- ترقيم عربي صريح ١٢٣٤٥؛ تحويل الأرقام النصية الظاهرة دون تغيير الإحداثيات الرياضية أو معرّفات الملفات أو قيم الإجابات.
- الاسم الجديد في الترويسة والعناوين والنصوص الظاهرة؛ التذييل الأكاديمي يبقى واحدًا في نهاية صفحة التمرير.

## الأصول
`assets/heritage/planet.webp`، `explorers.webp`، `drawing.webp`، `shams-wings.webp`.
الصور ذات قناة شفافية حقيقية. نُقلت من PNG إلى WebP lossless مع exact=True والتحقق من تطابق كل بكسل وقناة alpha، دون تغيير الرسم. الأصول الأصلية محفوظة في masters/. شيت الرفيقين: الطفلة يسار والطفل يمين. شيت شمس: ثلاث وضعيات أجنحة حقيقية في صف واحد.
الكوكب خيالي، وليس خريطة جغرافية. العناصر التراثية سياق بصري للمحطات، ولا تستخدم لتصحيح الهندسة؛ التصحيح من SVG والإحداثيات في الدروس.

## حدود هذه الدفعة
هذه دفعة الواجهات العامة المعتمدة. لم تُعد كتابة المحتوى التفصيلي لكل درس في سياق تراثي، ولم تُستبدل شخصية العصفور الأزرق المخبوزة داخل جميع صور الدروس القديمة؛ تحتاج تلك الصور اعتمادًا وتحديثًا تدريجيًا. الشخصية المستقلة في الواجهات الجديدة وأيقونات التلميح تستخدم شمس. التسجيلات الجديدة غير مولدة، ولا توجد مطالبة بتوليدها عبر ElevenLabs في هذه الدفعة. تخصيص العرض منفصل عن التكيف التربوي المبني على أداء الطفل، الذي يحتاج خطة وتطبيقًا وتحققًا مستقلًا.

## التحقق
اختبارات النموذج للإعدادات والترحيل والحفظ وإعادة الضبط؛ أسماء المحطات وروابطها وأعلامها؛ ترتيب DOM وRTL والأرقام؛ صور الشرح ووظيفة الإعدادات؛ اختبارات عدم تراجع المثلث والزاوية والمستطيل والمربع. تعذّر تشغيل المعاينة الداخلية بسبب غياب relay الخاص بالبيئة. لا يُدّعى اختبار المتصفحات والأجهزة باللمس فعليًا؛ يلزم استكمالها على النسخة المنشورة.

## نافذة الرفيق عند بدء الزيارة
تظهر نافذة اختيار الطفل/الطفلة عند تحميل الصفحة لكل زيارة، حتى مع وجود اختيار محفوظ. يُحدّد الاختيار السابق بصريًا. يبدأ الموقع بعد الاختيار، أو بعد إغلاق النافذة بالهروب مع وجود رفيق محفوظ. الزيارة الجديدة فقط تعيد النافذة؛ التنقل داخل الدرس لا يعيدها. لا تتغير مفاتيح التقدم أو الإنجاز.


## Approved lesson symbols and single station numbering
The home/world globe now uses planet-lessons-v2.webp, a transparent asset preserving the approved lesson symbolism. Station 1 rays/line at upper right, 2 angles lower right, 3 rectangle/square lower left, 4 triangle upper left, 5 comprehensive review trophy top. Only the native name cards display station numerals, including after completion updates; completion flags remain on the map and cards. The shared site header, lesson content, companion assets and state keys are unchanged. Approved mockups: 05-home-lesson-symbols-approved.png and 06-map-card-numbers-approved.png.


## Station card layout correction
Live browser inspection found legacy `.planet-stop span` rules giving every nested span a fixed 35-pixel medallion layout. The heritage cards now use isolated `.h-station-link` and `.h-station-copy` classes and a grid with a fixed number column, flexible copy column, and optional completion flag. Names, subtitles and completion text remain within the card. No lesson data or progress is changed.


## How-to-play companion scenes
Three approved steps use native Arabic text and numerals: choose station, try and learn, review achievement. Each illustration is a transparent two-tile sprite: girl on the left, boy on the right. The shared companion preference changes background position for all three scenes without altering progress. The drawing tile includes teacher Rana and the chosen learner with a Palestine outline on squared paper. Trophy tiles show only the chosen learner, front-facing. Shams, two decorative stars and the Palestine flag are separate elements. Header and footer are unchanged. Source masters are retained in masters/help-*.png.
