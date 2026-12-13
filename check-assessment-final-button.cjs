const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(__dirname+'/madar.js','utf8');
const handlers=src.slice(src.indexOf('function handleTest('),src.indexOf('function starKind('));
let lesson=0,index=0,selected=true,shown=[];const panel={dataset:{},querySelector(){return selected?{dataset:{value:'yes'},textContent:'نعم'}:null}};
const c={content:{querySelector:()=>panel},madarState:{quizzes:{}},quizData:()=>Array.from({length:4},()=>({})),effectiveQuestion:()=>({answer:'yes',choices:[['yes','نعم']],explain:'تفسير',goal:'classify'}),showFeedback:(title,text,kind,actions)=>shown=actions,saveMadar(){},recordAssessment(){},message(){},render(){},location:{hash:''}};vm.createContext(c);vm.runInContext(handlers,c);
for(lesson of [0,4])for(index of [0,3])for(const solved of [false,true]){
 panel.dataset={test:String(lesson),question:String(index)};
 c.madarState.quizzes[lesson]={current:index,answers:Array.from({length:4},(_,i)=>({solved:i===index?solved:true,attempts:solved?1:0,explanation:'تفسير'}))};
 c.handleTest('test-check',{});assert.equal(shown[0].label,index===3?'شاهد إنجازك':'السؤال التالي');if(solved)assert.equal(c.madarState.quizzes[lesson].answers[index].attempts,1,'review must not add an attempt');shown[0].run();if(index===3)assert.equal(c.location.hash,'#results/'+lesson);else assert.equal(c.madarState.quizzes[lesson].current,1);
}
const tri=fs.readFileSync(__dirname+'/triangle-lesson.js','utf8');
vm.runInContext(tri.slice(tri.indexOf('function triFinalAchievementReady('),tri.indexOf('function triFeedback(')),c);c.triQuizDone=q=>q.answers.length===5&&q.answers.every(a=>a.solved);
const done={current:4,answers:Array.from({length:5},()=>({solved:true}))};
assert(c.triFinalAchievementReady('quiz','teacher','quiz-4-correct',done));
for(const [stage,kind,id,q]of [['quiz','teacher','quiz-4-retry',done],['quiz','bird','quiz-4-hint',done],['application','teacher','quiz-4-correct',done],['quiz','teacher','quiz-3-correct',{...done,current:3}],['quiz','teacher','quiz-4-correct',{...done,answers:done.answers.map((e,i)=>({solved:i<4}))}]])assert(!c.triFinalAchievementReady(stage,kind,id,q));
assert(tri.includes('data-tri="quiz-next" data-tri-final-achievement hidden>شاهد إنجازك'));
console.log('PASS: first/fifth lesson success and solved-answer review show the correct final label and exact result route without new attempts; triangle final action requires last-question correctness and all five answers, never appears for a hint or error.');
