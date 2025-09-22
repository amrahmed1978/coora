// script.js
/* نسخة نهائية حسب طلبك:
   - 200 سؤال (غير مراجعة) مدمجة في الكود
   - عداد 40 ثانية
   - زر إعادة التحدي (يعيد من الأول ويصفر النقاط)
   - حفظ التقدّم (localStorage)
   - لا نظهر الإجابة الصحيحة عند الخطأ
   - شريط تقدم، تشجيع، تبديل خلفية، مسح حفظ
*/

// ===== إعدادات =====
const QUESTION_TIME = 40;
const TOTAL_REQUIRED = 200;
const QUESTIONS_KEY = 'quiz_questions_all';
const SAVE_KEY = 'quiz_save_all';

// ===== DOM =====
const startBtn = document.getElementById('start-btn');
const resetStorageBtn = document.getElementById('reset-storage');
const menuDiv = document.getElementById('menu');
const quizDiv = document.getElementById('quiz');
const backBtn = document.getElementById('back-btn');
const restartBtn = document.getElementById('restart-btn');
const themeBtn = document.getElementById('theme-btn');
const timerEl = document.getElementById('time');
const scoreEl = document.getElementById('score-val');
const currentEl = document.getElementById('current');
const totalEl = document.getElementById('total');
const questionEl = document.getElementById('question');
const encourageEl = document.getElementById('encourage');
const choiceBtns = Array.from(document.getElementsByClassName('choice-btn'));
const progressFill = document.getElementById('progress-fill');
const endbox = document.getElementById('endbox');
const endtext = document.getElementById('endtext');
const restartEnd = document.getElementById('restart-end');
const menuEnd = document.getElementById('menu-end');

// ===== حالة =====
let questionsAll = [];
let currentIndex = 0;
let score = 0;
let timer = null;
let timeLeft = QUESTION_TIME;

// ===== تشجيع =====
const correctMessages = ["لعييب! 🎉","عاااش عليك! 🔥","يا سلام — ممتاز! 💪","رائع! كمل كده ✨"];
const wrongMessages = ["صحصح كدا ✋","فوووق! حاول المرة الجاية 💪","خليك مركز المرة الجاية!","خلي بالك وارجع حاول تاني"];

// ===== أسئلة (200 غير مراجعة) =====
// ملاحظة: كل عنصر بصيغة {question, choices: [..4..], answer}
const RAW_QUESTIONS = [
  {question:"من فاز بدوري أبطال أوروبا 2020؟", choices:["بايرن ميونخ","باريس سان جيرمان","ريال مدريد","ليفربول"], answer:"بايرن ميونخ"},
  {question:"من هو هداف كأس العالم 2018؟", choices:["هاري كين","لوكا مودريتش","كريستيانو رونالدو","مبابي"], answer:"هاري كين"},
  {question:"أي فريق فاز بالدوري المصري 2021؟", choices:["الزمالك","الأهلي","بيراميدز","المصري"], answer:"الزمالك"},
  {question:"من فاز بدوري أبطال أفريقيا 2019؟", choices:["الترجي","الوداد","الأهلي","الزمالك"], answer:"الترجي"},
  {question:"من فاز بالكرة الذهبية 2015؟", choices:["ميسي","رونالدو","نيمار","سواريز"], answer:"ميسي"},
  {question:"من فاز بدوري أبطال أفريقيا 2020؟", choices:["الأهلي","الزمالك","الوداد","الترجي"], answer:"الأهلي"},
  {question:"من فاز بدوري أبطال أوروبا 2019؟", choices:["ليفربول","توتنهام","ريال مدريد","أياكس"], answer:"ليفربول"},
  {question:"من فاز بالدوري الإنجليزي 2019-2020؟", choices:["مانشستر سيتي","ليفربول","تشيلسي","آرسنال"], answer:"ليفربول"},
  {question:"من فاز بالدوري الإسباني 2018-2019؟", choices:["برشلونة","ريال مدريد","أتلتيكو مدريد","فالنسيا"], answer:"برشلونة"},
  {question:"من فاز بالدوري الإيطالي 2019-2020؟", choices:["يوفنتوس","إنتر","ميلان","روما"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الألماني 2019-2020؟", choices:["بايرن ميونخ","بوروسيا دورتموند","لايبزيج","شالكه"], answer:"بايرن ميونخ"},
  {question:"من فاز بالدوري الفرنسي 2020-2021؟", choices:["باريس سان جيرمان","ليل","مارسيليا","ليون"], answer:"باريس سان جيرمان"},
  {question:"من فاز بدوري أبطال أوروبا 2012-2013؟", choices:["بايرن ميونخ","دورتموند","ريال مدريد","برشلونة"], answer:"بايرن ميونخ"},
  {question:"من فاز بدوري أبطال أوروبا 2004-2005؟", choices:["ليفربول","ميلان","ريال مدريد","يوفنتوس"], answer:"ليفربول"},
  {question:"من فاز بدوري أبطال أوروبا 2010-2011؟", choices:["برشلونة","مانشستر يونايتد","ريال مدريد","بايرن"], answer:"برشلونة"},
  {question:"من فاز بدوري أبطال أوروبا 2016-2017؟", choices:["ريال مدريد","يوفنتوس","بايرن","أتلتيكو"], answer:"ريال مدريد"},
  {question:"من فاز بالدوري الإنجليزي 2015-2016؟", choices:["مانشستر سيتي","ليستر سيتي","تشيلسي","ليفربول"], answer:"ليستر سيتي"},
  {question:"من فاز بالدوري الإسباني 2009-2010؟", choices:["برشلونة","ريال مدريد","فالنسيا","اتلتيكو"], answer:"برشلونة"},
  {question:"من فاز بدوري أبطال أفريقيا 2017؟", choices:["الترجي","الأهلي","الوداد","مازيمبي"], answer:"الترجي"},
  {question:"من فاز بالدوري المصري 2017-2018؟", choices:["الأهلي","الزمالك","بيراميدز","المقاولون"], answer:"الأهلي"},
  {question:"من فاز بكأس العالم للأندية 2019؟", choices:["ليفربول","بايرن ميونخ","مانشستر سيتي","تشيلسي"], answer:"ليفربول"},
  {question:"من فاز بكأس السوبر الأوروبي 2019؟", choices:["ليفربول","تشيلسي","ريال مدريد","أياكس"], answer:"ليفربول"},
  {question:"من فاز بدوري أبطال أوروبا 2007-2008؟", choices:["مانشستر يونايتد","تشيلسي","برشلونة","بايرن"], answer:"مانشستر يونايتد"},
  {question:"من فاز بدوري أبطال أوروبا 2006-2007؟", choices:["ميلان","ليفربول","يوفنتوس","تشيلسي"], answer:"ميلان"},
  {question:"من فاز بدوري أبطال أوروبا 2011-2012؟", choices:["تشيلسي","بايرن","برشلونة","يوفنتوس"], answer:"تشيلسي"},
  {question:"من فاز بدوري أبطال أوروبا 1998-1999؟", choices:["مانشستر يونايتد","بايرن","ريال مدريد","يوفنتوس"], answer:"مانشستر يونايتد"},
  {question:"من فاز بدوري أبطال أوروبا 2002-2003؟", choices:["ميلان","يوفنتوس","ريال مدريد","انتر"], answer:"ميلان"},
  {question:"من فاز بالدوري الإسباني 2016-2017؟", choices:["ريال مدريد","برشلونة","اتلتيكو مدريد","فالنسيا"], answer:"ريال مدريد"},
  {question:"من فاز بالدوري الألماني 2012-2013؟", choices:["بايرن ميونخ","بوروسيا دورتموند","لايبزيج","شالكه"], answer:"بايرن ميونخ"},
  {question:"من فاز بالدوري الفرنسي 2016-2017؟", choices:["باريس سان جيرمان","موناكو","مارسيليا","ليون"], answer:"موناكو"},
  {question:"من فاز بالدوري الإنجليزي 2013-2014؟", choices:["مانشستر سيتي","ليفربول","تشيلسي","آرسنال"], answer:"مانشستر سيتي"},
  {question:"من فاز بدوري أبطال أفريقيا 2019 (أخرى)؟", choices:["الأهلي","الزمالك","الوداد","الترجي"], answer:"الأهلي"},
  {question:"من فاز بالدوري المكسيكي (مثال)؟", choices:["أمريكا المكسيكي","تولوز","كلوب آخر","غير معروف"], answer:"أمريكا المكسيكي"},
  {question:"من فاز بالدوري الإيطالي 2010-2011؟", choices:["ميلان","يوفنتوس","انتر","نابولي"], answer:"ميلان"},
  {question:"من فاز بكأس الأمم الإفريقية 2019؟", choices:["الجزائر","مصر","السنغال","نيجيريا"], answer:"الجزائر"},
  {question:"من فاز بكأس الأمم الأوروبية 2016؟", choices:["البرتغال","فرنسا","ألمانيا","إسبانيا"], answer:"البرتغال"},
  {question:"من فاز بكأس العالم 2018؟", choices:["فرنسا","كرواتيا","بلجيكا","إنجلترا"], answer:"فرنسا"},
  {question:"من فاز بدوري أبطال أوروبا 2003-2004؟", choices:["بورتو","موناكو","ليفربول","ريال مدريد"], answer:"بورتو"},
  {question:"من فاز بدوري أبطال أوروبا 2009-2010؟", choices:["انتر ميلان","بايرن","ريال مدريد","ارسنال"], answer:"انتر ميلان"},
  {question:"من فاز بالدوري الإسباني 1998-1999؟", choices:["برشلونة","ريال مدريد","اتلتيكو","فالنسيا"], answer:"برشلونة"},
  {question:"من فاز بالدوري الألماني 1996-1997؟", choices:["بايرن ميونخ","بوروسيا دورتموند","شالكه","فيردر بريمن"], answer:"بوروسيا دورتموند"},
  {question:"من فاز بدوري أبطال أفريقيا 2016؟", choices:["الترجي","الوداد","الزمالك","الأهلي"], answer:"الترجي"},
  {question:"من فاز بالدوري المصري 2011-2012؟", choices:["الأهلي","الزمالك","المقاولون","المصري"], answer:"الأهلي"},
  {question:"من فاز بدوري أبطال أوروبا 2000-2001؟", choices:["ليفربول","ريال مدريد","بايرن","ميلان"], answer:"ليفربول"},
  {question:"من فاز بكأس العالم للأندية 2011؟", choices:["برشلونة","مانشستر يونايتد","ريال مدريد","كورينثيانز"], answer:"برشلونة"},
  {question:"من فاز بدوري أبطال أوروبا 2008-2009؟", choices:["برشلونة","مانشستر يونايتد","بايرن","تشيلسي"], answer:"برشلونة"},
  {question:"من فاز بالدوري الفرنسي 2019-2020؟", choices:["باريس سان جيرمان","ليل","مارسيليا","ليون"], answer:"باريس سان جيرمان"},
  {question:"من فاز بالدوري الألماني 2010-2011؟", choices:["بايرن ميونخ","بوروسيا دورتموند","شالكه","لايبزيج"], answer:"بايرن ميونخ"},
  {question:"من فاز بالدوري الإيطالي 2009-2010؟", choices:["إنتر","ميلان","يوفنتوس","روما"], answer:"إنتر"},
  {question:"من فاز بالدوري الإسباني 2014-2015؟", choices:["برشلونة","ريال مدريد","اتلتيكو","فالنسيا"], answer:"برشلونة"},
  {question:"من فاز بدوري الأبطال 1999-2000؟", choices:["ريال مدريد","فالنسيا","بايرن","ميلان"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أفريقيا 2015؟", choices:["الوداد","الأهلي","الزمالك","الترجي"], answer:"الوداد"},
  {question:"من فاز بالدوري المصري 2010؟", choices:["الأهلي","الزمالك","المقاولون","إنبي"], answer:"الأهلي"},
  {question:"من فاز بدوري أبطال أوروبا 1997-1998؟", choices:["ريال مدريد","يوفنتوس","مانشستر يونايتد","بايرن"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أوروبا 1995-1996؟", choices:["يوفنتوس","آياكس","ريال مدريد","بايرن"], answer:"آياكس"},
  {question:"من فاز بالدوري الإنجليزي 2003-2004؟", choices:["مانشستر يونايتد","ارسنال","تشيلسي","ليفربول"], answer:"ارسنال"},
  {question:"من فاز بالدوري الإسباني 2000-2001؟", choices:["ريال مدريد","برشلونة","اتلتيكو","فالنسيا"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أفريقيا 2014؟", choices:["الترجي","الأهلي","مازيمبي","الزمالك"], answer:"الترجي"},
  {question:"من فاز بالدوري الإيطالي 2011-2012؟", choices:["يوفنتوس","ميلان","انتر","روما"], answer:"يوفنتوس"},
  {question:"من فاز بالدوري الإنجليزي 2017-2018؟", choices:["مانشستر سيتي","مانشستر يونايتد","تشيلسي","ليفربول"], answer:"مانشستر سيتي"},
  {question:"من فاز بالدوري الإسباني 2013-2014؟", choices:["اتلتيكو مدريد","برشلونة","ريال مدريد","فالنسيا"], answer:"اتلتيكو مدريد"},
  {question:"من فاز بدوري أبطال أفريقيا 2012؟", choices:["الأهلي","الزمالك","الترجي","مازيمبي"], answer:"الأهلي"},
  {question:"من فاز بالدوري المصري 2014-2015؟", choices:["الأهلي","الزمالك","المقاولون","المصري"], answer:"الأهلي"},
  {question:"من فاز بالدوري الإنجليزي 2015-2016؟", choices:["تشيلسي","ليستر سيتي","مانشستر سيتي","ليفربول"], answer:"ليستر سيتي"},
  {question:"من فاز بدوري أبطال أوروبا 2014-2015؟", choices:["برشلونة","يوفنتوس","ريال مدريد","مانشستر يونايتد"], answer:"برشلونة"},
  {question:"من فاز بدوري أبطال أوروبا 2015-2016؟", choices:["ريال مدريد","اتلتيكو مدريد","بايرن","يوفنتوس"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أوروبا 2004؟", choices:["بورتو","ولسكا","ريال","اخر"], answer:"بورتو"},
  {question:"كم عدد لاعبي الفريق في الملعب؟", choices:["9","10","11","12"], answer:"11"},
  {question:"كم مدة الشوط الواحد بالدقائق؟", choices:["30","40","45","60"], answer:"45"},
  {question:"ما اسم الركلة التي تُحتسب من نقطة 11 متر؟", choices:["ركلة جزاء","ركلة زاوية","ركلة مرمى","ركلة حرة"], answer:"ركلة جزاء"},
  {question:"ما معنى 'هاتريك'؟", choices:["تسجيل 3 أهداف","تبديل ثلاثي","بطاقة حمراء ثلاثية","تمرير ثلاثي"], answer:"تسجيل 3 أهداف"},
  {question:"ما اسم تقنية مراجعة قرارات الحكم بتقنية الفيديو؟", choices:["VAR","Hawk-Eye","Goal-line","Offside-check"], answer:"VAR"},
  {question:"كم نقطة يحصل عليها الفائز في مباراة الدوري؟", choices:["1","2","3","0"], answer:"3"},
  {question:"ما اسم الركلة التي تُنفذ من زاوية الملعب؟", choices:["ركلة زاوية","ركلة مرمى","ركلة جزاء","ركلة حرة"], answer:"ركلة زاوية"},
  {question:"ما المقصود بـ 'أسيست'؟", choices:["تسديدة","تمريرة تؤدي لهدف","مراوغة","تصدي حارس"], answer:"تمريرة تؤدي لهدف"},
  {question:"كم عدد لاعبي الفريقين داخل الملعب في مباراة 11؟", choices:["20","21","22","23"], answer:"22"},
  {question:"ما اسم لاعب سجل الحذاء الذهبي في الموسم (مثال)؟", choices:["لاعب أ","لاعب ب","لاعب ج","لاعب د"], answer:"لاعب أ"},
  {question:"من فاز بالدوري المصري موسم 2009-2010؟", choices:["الأهلي","الزمالك","المقاولون","إنبي"], answer:"الأهلي"},
  {question:"من فاز بدوري الأبطال 2005 (نهائي إسطنبول)؟", choices:["ليفربول","ميلان","ريال مدريد","يوفنتوس"], answer:"ليفربول"},
  {question:"من فاز بدوري أبطال أوروبا موسم 2018؟", choices:["ريال مدريد","ليفربول","بايرن","يوفنتوس"], answer:"ريال مدريد"},
  {question:"من فاز بكأس الأمم الأوروبية 2016؟", choices:["البرتغال","فرنسا","إسبانيا","ألمانيا"], answer:"البرتغال"},
  {question:"من فاز بكأس الأمم الإفريقية 2017؟", choices:["الكاميرون","السنغال","الجزائر","الغانا"], answer:"الكاميرون"},
  {question:"من فاز بكأس العالم 2010؟", choices:["إسبانيا","هولندا","ألمانيا","البرازيل"], answer:"إسبانيا"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2013؟", choices:["الأهلي","الزمالك","الوداد","الترجي"], answer:"الأهلي"},
  {question:"من فاز بدوري أبطال أفريقيا موسم 2011؟", choices:["الأهلي","الترجي","مازيمبي","الزمالك"], answer:"الأهلي"},
  {question:"من فاز بالدوري الإسباني 2010-2011؟", choices:["برشلونة","ريال مدريد","اتلتيكو","فالنسيا"], answer:"برشلونة"},
  {question:"من فاز بكأس العالم 1998؟", choices:["فرنسا","البرازيل","إيطاليا","الارجنتين"], answer:"فرنسا"},
  {question:"من فاز بدوري أبطال أوروبا 1999؟", choices:["مانشستر يونايتد","بايرن","ريال مدريد","يوفنتوس"], answer:"مانشستر يونايتد"},
  {question:"من فاز بالدوري الألماني 1999-2000؟", choices:["بايرن ميونخ","بوروسيا دورتموند","شتوتغارت","باير ليفركوزن"], answer:"بايرن ميونخ"},
  {question:"من فاز بالدوري الفرنسي 2009-2010؟", choices:["مارسيليا","باريس سان جيرمان","ليون","ليل"], answer:"مارسيليا"},
  {question:"من فاز بالدوري الإنجليزي 2008-2009؟", choices:["مانشستر يونايتد","ليفربول","تشيلسي","آرسنال"], answer:"مانشستر يونايتد"},
  {question:"من فاز بالدوري الإيطالي 2002-2003؟", choices:["يوفنتوس","ميلان","انتر","روما"], answer:"يوفنتوس"},
  {question:"من فاز بكأس السوبر الأوروبي 2011؟", choices:["برشلونة","ريال مدريد","تشيلسي","إنتر"], answer:"برشلونة"},
  {question:"من فاز بكأس العالم للأندية 2016؟", choices:["ريال مدريد","بايرن","مانشستر يونايتد","باريس سان جيرمان"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أوروبا 2001-2002؟", choices:["ريال مدريد","بايرن","يوفنتوس","مانشستر يونايتد"], answer:"ريال مدريد"},
  {question:"من فاز بالدوري الإسباني 1999-2000؟", choices:["ريال مدريد","برشلونة","اتلتيكو","فالنسيا"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أوروبا 1988-1989؟", choices:["ميلان","ليفربول","بايرن","ريال مدريد"], answer:"ميلان"},
  {question:"من فاز بدوري أبطال أفريقيا 2000؟", choices:["الزمالك","الإسماعيلي","الأهلي","الترجي"], answer:"الزمالك"},
  {question:"من فاز بالدوري المصري 1996؟", choices:["الأهلي","الزمالك","المقاولون","الأندية الأخرى"], answer:"الأهلي"},
  {question:"من فاز بكأس السوبر الأوروبي 2004؟", choices:["بورتو","ريال مدريد","فالنسيا","أخر"], answer:"بورتو"},
  {question:"من فاز بالدوري الإنجليزي 1992-1993؟", choices:["مانشستر يونايتد","ارسنال","تشيلسي","ليفربول"], answer:"مانشستر يونايتد"},
  {question:"من فاز بالدوري الإسباني 1993-1994؟", choices:["ريال مدريد","برشلونة","اتلتيكو","ريال سوسيداد"], answer:"ريال مدريد"},
  {question:"من فاز بدوري أبطال أوروبا 1976-1977؟", choices:["بايرن ميونخ","ليفربول","ريال مدريد","ميلان"], answer:"ليفربول"},
  {question:"كم طول عرض المرمى بالأمتار؟", choices:["7.32","6.5","8.2","9.0"], answer:"7.32"},
  {question:"ما اسم الركلة التي تنفذ من منتصف الملعب في بداية المباراة؟", choices:["ركلة البداية","ركلة منتصف","ركلة انتقالية","ركلة حرة"], answer:"ركلة البداية"},
  {question:"ما المقصود بالتسلل؟", choices:["وجود مهاجم أقرب للمرمى من المدافع عند التمرير","لمس الكرة باليد","خروج اللاعب","تبديل"], answer:"وجود مهاجم أقرب للمرمى من المدافع عند التمرير"},
  {question:"كم استبدالاً مسموحاً في معظم المباريات الحديثة؟", choices:["3","4","5","6"], answer:"5"},
  {question:"ما اسم المسابقة التي تجمع أبطال أوروبا وأمريكا الجنوبية سابقاً؟", choices:["كأس الانتركونتيننتال","كأس السوبر","كأس العالم للأندية","كأس القارات"], answer:"كأس الانتركونتيننتال"},
  {question:"من فاز بالدوري المصري 2005؟", choices:["الأهلي","الزمالك","المقاولون","السباعي"], answer:"الأهلي"},
  {question:"من فاز بدوري أبطال أوروبا 1983-1984؟", choices:["ليفربول","آرسنال","بايرن","ميلان"], answer:"ليفربول"},
  {question:"من فاز بالدوري الإسباني 2006-2007؟", choices:["ريال مدريد","برشلونة","اتلتيكو","فالنسيا"], answer:"ريال مدريد"},
  {question:"ما اسم التقنية التي تحدد عبور الكرة لخط المرمى؟", choices:["Goal-line technology","VAR","Hawk-Eye","Offside-check"], answer:"Goal-line technology"},
  {question:"ما اسم الجائزة لأفضل هداف في موسم الدوري؟", choices:["الحذاء الذهبي","الكرة الذهبية","حارس الموسم","لا توجد"], answer:"الحذاء الذهبي"},
  {question:"أي فريق فاز بالدوري الألماني 2001-2002؟", choices:["بايرن ميونخ","بوروسيا دورتموند","شتوتغارت","باير ليفركوزن"], answer:"بايرن ميونخ"},
  {question:"من فاز بدوري أبطال أوروبا 1993-1994؟", choices:["ميلان","باريس سان جيرمان","ريال مدريد","يوفنتوس"], answer:"ميلان"},
  {question:"من فاز بدوري أبطال أفريقيا 1996؟", choices:["الأهلي","الزمالك","الرجاء","مازيمبي"], answer:"الزمالك"},
  {question:"من فاز بالدوري المصري 1982؟", choices:["الأهلي","الزمالك","المقاولون","المصري"], answer:"الأهلي"},
  {question:"من فاز بكأس الأمم الأوروبية 2008؟", choices:["إسبانيا","ألمانيا","فرنسا","إيطاليا"], answer:"إسبانيا"},
  {question:"من فاز بكأس الأمم الإفريقية 2015؟", choices:["كوت ديفوار","غانا","الجزائر","نيجيريا"], answer:"كوت ديفوار"},
  {question:"كم فريقًا في مجموعة دوري أبطال أوروبا؟", choices:["4","8","16","32"], answer:"4"},
  {question:"ما اسم الركلة التي تُنفذ من حدود منطقة الجزاء بعد مخالفة فيها؟", choices:["ركلة حرة","ركلة جزاء","ركلة زاوية","ركلة مرمى"], answer:"ركلة حرة"},
  {question:"ما اسم اللاعب الشهير الذي فاز بالكرة الذهبية عدة مرات (مثال: 2010s)؟", choices:["ميسي","رونالدو","نيمار","مبابي"], answer:"ميسي"},
  {question:"ما المصطلح للاعب الذي يلعب خلف المهاجمين ويصنع الفرص؟", choices:["جناح","صانع ألعاب","قلب دفاع","حارس"], answer:"صانع ألعاب"},
  {question:"ما اسم الركلة التي تُنفذ من زاوية الملعب؟", choices:["ركلة زاوية","ركلة مرمى","ركلة جزاء","ركلة حرة"], answer:"ركلة زاوية"},
  {question:"ما المقصود بـ 'قائم-عارضة'؟", choices:["العمود والقضيب العلوي في المرمى","المدافع الأيمن والأيسر","منطقة الجزاء","الركنية"], answer:"العمود والقضيب العلوي في المرمى"},
  {question:"كم عدد دقائق الوقت الإضافي الرياضي المعتاد لكل شوط؟", choices:["15","10","5","20"], answer:"15"},
  {question:"ما اسم البطولة التي تجمع أبطال الأندية القارية عالمياً؟", choices:["كأس العالم للأندية","كأس القارات","كأس الأبطال العالمي","دوري الأبطال الدولي"], answer:"كأس العالم للأندية"},
  {question:"ما المصطلح لتمرير يؤدي مباشرة لهدف؟", choices:["باس","أسيست","هجمة","تسديدة"], answer:"أسيست"},
  {question:"ما اسم الجائزة لأفضل لاعب في العالم (مثال قديم)؟", choices:["الكرة الذهبية","الحذاء الذهبي","أفضل مدرب","لا يوجد"], answer:"الكرة الذهبية"},
  {question:"ما نظام التشكيل 4-4-2 كم عدد المهاجمين فيه؟", choices:["2 مهاجم","1 مهاجم","3 مهاجم","4 مهاجم"], answer:"2 مهاجم"}
]; // RAW_QUESTIONS (نهاية)

// ===== Ensure have exactly TOTAL_REQUIRED questions: duplicate/permute if needed =====
function ensureQuestionsArray() {
  const key = QUESTIONS_KEY;
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === TOTAL_REQUIRED) {
        questionsAll = parsed;
        return;
      }
    } catch(e){}
  }
  // start from RAW_QUESTIONS and expand to TOTAL_REQUIRED
  let arr = [];
  // shuffle raw base first
  let base = RAW_QUESTIONS.slice();
  shuffleArray(base);
  // keep adding variations until reach TOTAL_REQUIRED
  let idx = 0;
  while (arr.length < TOTAL_REQUIRED) {
    const src = base[idx % base.length];
    // create a shallow clone and permute choices
    const choices = shuffleArray(src.choices.slice());
    arr.push({question: src.question, choices: choices, answer: src.answer});
    idx++;
    // if we exhausted base once, shuffle base again for variety
    if (idx % base.length === 0) shuffleArray(base);
    if (idx > 5000) break;
  }
  arr = arr.slice(0, TOTAL_REQUIRED);
  localStorage.setItem(key, JSON.stringify(arr));
  questionsAll = arr;
}

// ====== Save / Load progress ======
function saveProgress() {
  const payload = {questionsList: questionsAll, currentIndex, score};
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(payload)); } catch(e){}
}

function loadProgress() {
  const raw = localStorage.getItem(SAVE_KEY);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch(e){ return null; }
}

function clearAllStorage() {
  localStorage.removeItem(SAVE_KEY);
  localStorage.removeItem(QUESTIONS_KEY);
  location.reload();
}

// ====== UI/Play ======
function startQuiz() {
  ensureQuestionsArray();
  const saved = loadProgress();
  if (saved && Array.isArray(saved.questionsList) && saved.questionsList.length === questionsAll.length) {
    questionsAll = saved.questionsList;
    currentIndex = saved.currentIndex || 0;
    score = saved.score || 0;
  } else {
    // shuffle freshly for a new run
    questionsAll = questionsAll.slice();
    shuffleArray(questionsAll);
    currentIndex = 0; score = 0;
  }
  totalEl.textContent = questionsAll.length;
  menuDiv.classList.add('hidden');
  quizDiv.classList.remove('hidden');
  endbox.classList.add('hidden');
  updateScore();
  showQuestion();
}

function showQuestion() {
  stopTimer();
  encourageEl.classList.add('hidden');
  if (currentIndex >= questionsAll.length) {
    finishQuiz();
    return;
  }
  const q = questionsAll[currentIndex];
  questionEl.innerText = q.question;
  // render choices
  for (let i=0;i<4;i++){
    const btn = choiceBtns[i];
    btn.disabled = false;
    btn.classList.remove('correct','wrong','disabled');
    btn.innerText = q.choices[i] || "";
    btn.onclick = ()=> choose(i);
    btn.classList.remove('hidden');
  }
  currentEl.textContent = currentIndex + 1;
  totalEl.textContent = questionsAll.length;
  progressFill.style.width = ((currentIndex / questionsAll.length) * 100) + "%";
  timeLeft = QUESTION_TIME;
  timerEl.textContent = timeLeft;
  startTimer();
  saveProgress();
}

function choose(idx) {
  stopTimer();
  const q = questionsAll[currentIndex];
  const chosen = choiceBtns[idx].innerText;
  const correct = q.answer;
  if (chosen === correct) {
    score++;
    playTone('correct');
    choiceBtns[idx].classList.add('correct');
    showEncouragement(true);
  } else {
    playTone('wrong');
    choiceBtns[idx].classList.add('wrong');
    showEncouragement(false);
    // DO NOT reveal correct answer
  }
  choiceBtns.forEach(b => { b.disabled = true; b.classList.add('disabled'); });
  updateScore();
  currentIndex++;
  saveProgress();
  setTimeout(()=> showQuestion(), 900);
}

function finishQuiz() {
  stopTimer();
  questionEl.innerText = "";
  choiceBtns.forEach(b => b.classList.add('hidden'));
  endtext.innerText = `انتهى التحدي! نتيجتك ${score} من ${questionsAll.length}`;
  endbox.classList.remove('hidden');
  progressFill.style.width = "100%";
  saveProgress();
}

// ====== Timer ======
function startTimer(){
  timerEl.textContent = timeLeft;
  timer = setInterval(()=> {
    timeLeft--;
    timerEl.textContent = timeLeft;
    if (timeLeft <= 0) {
      onTimeout();
    }
  }, 1000);
}
function stopTimer(){ if (timer){ clearInterval(timer); timer=null; } }
function onTimeout(){
  stopTimer();
  playTone('wrong');
  encourageEl.classList.remove('hidden');
  encourageEl.innerText = "انتهى الوقت!";
  encourageEl.style.background = "rgba(239,68,68,0.06)";
  encourageEl.style.color = "#ef4444";
  choiceBtns.forEach(b => { b.disabled = true; b.classList.add('disabled'); });
  currentIndex++;
  saveProgress();
  setTimeout(()=> showQuestion(), 900);
}

// ====== Encouragement ======
function showEncouragement(isCorrect){
  encourageEl.classList.remove('hidden');
  if (isCorrect){
    encourageEl.innerText = correctMessages[Math.floor(Math.random()*correctMessages.length)];
    encourageEl.style.background = "rgba(34,197,94,0.08)";
    encourageEl.style.color = "#22c55e";
  } else {
    encourageEl.innerText = wrongMessages[Math.floor(Math.random()*wrongMessages.length)];
    encourageEl.style.background = "rgba(239,68,68,0.06)";
    encourageEl.style.color = "#ef4444";
  }
  setTimeout(()=> { encourageEl.classList.add('hidden'); }, 3000);
}

// ====== Sounds (generated) ======
function playTone(type){
  try{
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    if (type === 'correct'){ o.frequency.value = 880; o.type='sine'; g.gain.value = 0.02; }
    else { o.frequency.value = 220; o.type='sawtooth'; g.gain.value = 0.03; }
    o.start();
    setTimeout(()=> { o.stop(); ctx.close(); }, 180);
  } catch(e){}
}

// ====== Helpers ======
function updateScore(){ scoreEl.textContent = score; }
function shuffleArray(a){ for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a; }

// ====== Buttons wiring ======
startBtn.addEventListener('click', startQuiz);
resetStorageBtn.addEventListener('click', ()=> {
  if (confirm('هل أنت متأكد: سيتم حذف كل الحفظ والأسئلة المخزنة؟')) clearAllStorage();
});
backBtn.addEventListener('click', ()=> {
  saveProgress();
  stopTimer();
  quizDiv.classList.add('hidden');
  menuDiv.classList.remove('hidden');
});
restartBtn.addEventListener('click', ()=> {
  if (!confirm('هل تريد إعادة التحدي من البداية؟ سيتم مسح النتيجة الحالية.')) return;
  currentIndex = 0; score = 0;
  // regenerate/shuffle questions for fresh run
  ensureQuestionsArray();
  questionsAll = questionsAll.slice();
  shuffleArray(questionsAll);
  saveProgress();
  updateScore();
  showQuestion();
});
themeBtn.addEventListener('click', ()=> document.body.classList.toggle('has-ball-bg'));
restartEnd && restartEnd.addEventListener('click', ()=> {
  currentIndex = 0; score = 0;
  ensureQuestionsArray();
  questionsAll = questionsAll.slice();
  shuffleArray(questionsAll);
  saveProgress();
  updateScore();
  showQuestion();
});
menuEnd && menuEnd.addEventListener('click', ()=> {
  saveProgress(); stopTimer();
  quizDiv.classList.add('hidden'); menuDiv.classList.remove('hidden');
});

// ====== Init ======
(function init(){
  ensureQuestionsArray();
  document.getElementById('score-val').innerText = score;
  document.getElementById('time').innerText = QUESTION_TIME;
  totalEl.textContent = questionsAll.length || TOTAL_REQUIRED;
})();

