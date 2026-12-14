/* Masar — cloud layer: sign in, sync, import/export, custom personas.
   Loaded after the app script. Adds itself to the existing app (no rebuild). */
(function(){
'use strict';
var SBURL='https://lktgqjjoduxybvjpfvwg.supabase.co';
var SBKEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxrdGdxampvZHV4eWJ2anBmdndnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MDgzNjAsImV4cCI6MjExMjQ4NDM2MH0.3nX5tIQZzPwVxKj_vKCQqaLptPg5A-omVuVY02pR_Mc';
var DEMO=/[?&]demo=1/.test(location.search)&&/^(localhost|127\.0\.0\.1|file)$/.test(location.hostname);
var ON=!DEMO && typeof window.supabase!=='undefined' && !!SBURL;
/* ---------- public share page (?s=token): no sign-in, reads one shared task */
var SHARE_TOKEN=(location.search.match(/[?&]s=([A-Za-z0-9_-]+)/)||[])[1]||'';
function shareRpc(tok){
 return fetch(SBURL+'/rest/v1/rpc/shared_task',{method:'POST',
  headers:{'apikey':SBKEY,'Authorization':'Bearer '+SBKEY,'Content-Type':'application/json'},
  body:JSON.stringify({p_token:tok})}).then(function(r){return r.json()});
}
if(SHARE_TOKEN){
 window.masarCloud={sharedTask:shareRpc,shareToken:SHARE_TOKEN};
 return;
}

/* ---------- text */
var I={
 ar:{login:'تسجيل الدخول',signup:'إنشاء حساب',email:'الإيميل',password:'الباسورد',name:'الاسم',phone:'الموبايل',
  loginTitle:'ادخل على حسابك',loginSub:'بياناتك بتتحفظ على السيرفر وتفتحها من أي جهاز.',
  orWith:'أو',googleBtn:'الدخول بجوجل',
  noAccount:'معندكش حساب؟',haveAccount:'عندك حساب بالفعل؟',forgot:'نسيت الباسورد؟',
  adminPanel:'لوحة الإدارة',adminBody:'اضغط «اعرض المسجلين» تشوف كل اللي سجلوا وحالة كل حساب.',adminEmpty:'مفيش حسابات لسه.',adminShow:'اعرض المسجلين',adminRefresh:'تحديث',adminCount:'{n} حساب',adminLoad:'بتحميل…',stActive:'نشط',stCancelled:'لغى الحساب',stCancel:'علّمه ملغي',stRestore:'رجّعه',cancelMine:'إلغاء حسابي',cancelMineSub:'الحساب بيتقفل ومش هتقدر تدخل تاني. بياناتك بتفضل محفوظة زي ما هي.',cancelConfirm:'متأكدة إنك عايزة تلغي حسابك؟',cancelYes:'أيوه، الغيه',cancelNo:'لا، رجعني',cancelledNote:'الحساب اتقفل. بياناتك لسه محفوظة، ولو عايزة ترجعي كلمينا.',cancelFail:'مش عارف ألغي الحساب دلوقتي. جرب تاني.',authErr:'مش عارف أدخل. راجع الإيميل والباسورد.',confirmSent:'بعتنا إيميل تأكيد على {email}. افتح اللينك من الإيميل وبعدين ادخل بحسابك.',confirmNeeded:'الإيميل ده لسه مش متأكد. افتح لينك التأكيد اللي بعتناه الأول.',authNeed:'اكتب الإيميل والباسورد.',resetSent:'بعتنالك لينك تغيير الباسورد على الإيميل.',resetNeed:'اكتب الإيميل الأول.',
  loading:'لحظة…',cloud:'السيرفر والمزامنة',cloudOff:'مش متوصل',signedInAs:'داخل بحساب',signOut:'تسجيل الخروج',
  syncNow:'تحديث من السيرفر',synced:'متزامن',syncing:'بيزامن…',syncFail:'المزامنة وقعت، هحاول تاني',
  exportBtn:'تصدير نسخة من بياناتي',importBtn:'استيراد نسخة',importTitle:'مراجعة الاستيراد',importNew:'جديد',
  importConfirm:'استيراد',cancel:'إلغاء',
  localDataTitle:'عندك بيانات على المتصفح',localDataBody:'دي بياناتك اللي على الجهاز. تحب ترفعها على السيرفر؟',
  uploadBtn:'ارفعها للسيرفر',laterBtn:'مش دلوقتي',uploaded:'اترفعت للسيرفر ✓',
  keepLocal:'بيانات المتصفح زي ما هي. مفيش حاجة اتمسحت.',
  roles:'الشخصيات',newRole:'+ شخصية جديدة',roleName:'اسم الشخصية',roleTasks:'مهام الشخصية',
  addRoleTask:'+ مهمة للشخصية',noRoleTasks:'لسه مفيش مهام. ضيف مهام الشخصية.',delRole:'حذف',
  myJob:'وظيفتك',jobOther:'وظيفة تانية',jobFree:'أو اكتب وظيفتك بنفسك',
  mergeTitle:'في بيانات على السيرفر وعلى الجهاز',mergeBody:'هضيف اللي على الجهاز من غير ما أمسح حاجة من السيرفر.',
  mergeBtn:'ضيف بيانات الجهاز',rows:'صفوف',done:'تم',nothingNew:'مفيش حاجة جديدة تضيفها',pwNew:'باسورد جديد',pwSave:'حفظ الباسورد',
  expTitle:'تصدير بيانات الحسابات',expBody:'كل الحسابات المسجّلة: الاسم والسن والموبايل والإيميل والوظيفة وتاريخ التسجيل. الملف بيتنزّل على جهازك، ومفيش أى حاجة بتتمسح.',expCsv:'تنزيل CSV',expXlsx:'تنزيل Excel',expDone:'اتنزّل: {n} حساب',expErr:'التصدير ماقدرش يشتغل',adminBadge:'أدمن'},
 en:{login:'Sign in',signup:'Create account',email:'Email',password:'Password',name:'Name',phone:'Phone',
  loginTitle:'Sign in to your account',loginSub:'Your data is saved on the server and opens on any device.',
  orWith:'or',googleBtn:'Continue with Google',
  noAccount:'No account yet?',haveAccount:'Already have an account?',forgot:'Forgot password?',
  adminPanel:'Admin',adminBody:'Press “show signups” to see everyone and their account status.',adminEmpty:'No accounts yet.',adminShow:'Show signups',adminRefresh:'Refresh',adminCount:'{n} accounts',adminLoad:'Loading…',stActive:'Active',stCancelled:'Cancelled',stCancel:'Mark cancelled',stRestore:'Restore',cancelMine:'Cancel my account',cancelMineSub:'The account closes and you cannot sign in again. Your data stays exactly as it is.',cancelConfirm:'Cancel your account?',cancelYes:'Yes, cancel it',cancelNo:'No, go back',cancelledNote:'This account is closed. Your data is still saved.',cancelFail:'Could not cancel right now. Try again.',authErr:'Could not sign in. Check the email and password.',confirmSent:'We sent a confirmation email to {email}. Open the link in it, then sign in.',confirmNeeded:'This email is not confirmed yet. Open the confirmation link we sent first.',authNeed:'Enter your email and password.',resetSent:'A password reset link is on its way.',resetNeed:'Enter your email first.',
  loading:'One moment…',cloud:'Server and sync',cloudOff:'Not connected',signedInAs:'Signed in as',signOut:'Sign out',
  syncNow:'Refresh from server',synced:'Synced',syncing:'Syncing…',syncFail:'Sync failed, retrying',
  exportBtn:'Export a copy of my data',importBtn:'Import a copy',importTitle:'Review import',importNew:'new',
  importConfirm:'Import',cancel:'Cancel',
  localDataTitle:'You have data in this browser',localDataBody:'This is the data on this device. Upload it to the server?',
  uploadBtn:'Upload to server',laterBtn:'Not now',uploaded:'Uploaded to the server ✓',
  keepLocal:'Your browser data is untouched. Nothing was deleted.',
  roles:'Personas',newRole:'+ New persona',roleName:'Persona name',roleTasks:'Persona tasks',
  addRoleTask:'+ Add a persona task',noRoleTasks:'No tasks yet. Add this persona\'s tasks.',delRole:'Delete',
  myJob:'Your job',jobOther:'Other job',jobFree:'Or type your own job',
  mergeTitle:'There is data on the server and on this device',mergeBody:'I will add the device rows without deleting anything on the server.',
  mergeBtn:'Add device data',rows:'rows',done:'Done',nothingNew:'Nothing new to add',pwNew:'New password',pwSave:'Save password',
  expTitle:'Export accounts',expBody:'Every account that signed up: name, age, phone, email, job and sign-up date. The file downloads to this device; nothing is deleted.',expCsv:'Download CSV',expXlsx:'Download Excel',expDone:'Downloaded: {n} accounts',expErr:'Export failed',adminBadge:'Admin'}
};
Object.keys(I).forEach(function(k){Object.assign(T[k],I[k])});

/* ---------- state */
var sb=null, sess=null, me=null, myEmail='', ready=false, importPending=false, snap=null;
var syncTimer=null, syncBusy=false, syncErr=false, lastSync=0, memberSig={};
var authMode='login', authMsg='', impPreview=null, pendingMerge=null;

function note(m){authMsg=m||''}
function setSync(s){ if(s==='err'){syncErr=true} else if(s==='ok'){syncErr=false;lastSync=Date.now()} syncBusy=(s==='syncing'); }
function esc2(v){return esc(v)}
function loc2(){return S.lang==='ar'?'ar-EG-u-nu-latn':'en-US'}

/* ---------- counts / mapping */
function localCount(){
  var n=(S.tasks||[]).length+(S.ideas||[]).length+(S.goals||[]).length+(S.calcs||[]).length+(S.roles||[]).length;
  (S.goals||[]).forEach(function(g){n+=(g.phases||[]).length});
  (S.calcs||[]).forEach(function(c){n+=(c.exp||[]).length+(c.inc||[]).length+(c.members||[]).length});
  return n;
}
function summaryHTML(){
  var parts=[];
  function p(k,n){ if(n) parts.push('<span class="chip">'+esc(t(k))+' '+n+'</span>') }
  p('tasks',(S.tasks||[]).length); p('ideas',(S.ideas||[]).length); p('goals',(S.goals||[]).length);
  p('calcs',(S.calcs||[]).length); p('roles',(S.roles||[]).length);
  return parts.join(' ')||('<span class="mut">'+esc(t('nothingNew'))+'</span>');
}
function calcRoleOf(c){
  if(!c) return null;
  if(!c.owner_id||c.owner_id===me) return 'owner';
  var m=(c.members||[]).filter(function(x){return (x.email||'').toLowerCase()===myEmail})[0];
  return m?m.role:null;
}
function rowsFromState(){
  var R={tasks:[],ideas:[],goals:[],phases:[],calcs:[],members:[],expenses:[],incomes:[],roles:[],profile:[]};
  if(!me) return R;
  (S.tasks||[]).forEach(function(x){R.tasks.push({id:x.id,user_id:me,title:x.title||'',pr:x.pr||'medium',due:x.due||null,time:x.time||null,rep:x.rep||'none',done:!!x.done})});
  (S.ideas||[]).forEach(function(x){R.ideas.push({id:x.id,user_id:me,text:x.text||'',conv:!!x.conv})});
  (S.goals||[]).forEach(function(g){
    R.goals.push({id:g.id,user_id:me,title:g.title||'',start_date:g.start||null,end_date:g.end||null});
    (g.phases||[]).forEach(function(p,i){R.phases.push({id:p.id,goal_id:g.id,user_id:me,name:p.name||'',s:p.s||null,e:p.e||null,done:!!p.done,pos:i})});
  });
  (S.roles||[]).forEach(function(r){R.roles.push({id:r.id,user_id:me,name:r.name||'',tasks:r.tasks||[]})});
  (S.calcs||[]).forEach(function(c){
    var role=calcRoleOf(c);
    if(role==='owner'){
      R.calcs.push({id:c.id,owner_id:me,name:c.name||'',cur:c.cur||'EGP',budget:Number(c.budget||0),lim:Number(c.limit||80),cats:c.cats||[],cat_limits:c.catLimits||{}});
      (c.members||[]).forEach(function(m){R.members.push({calc_id:c.id,email:(m.email||'').toLowerCase(),role:m.role||'viewer'})});
    }
    if(role==='owner'||role==='editor'){
      (c.exp||[]).forEach(function(e){R.expenses.push({id:e.id,calc_id:c.id,owner_id:me,item:e.item||'',amt:Number(e.amt||0),from_place:e.from||'',note:e.note||'',cat:catName(c,e),date:e.date||null,sup:e.sup||null,link_page:e.linkPage||null,link_product:e.linkProd||null})});
      (c.inc||[]).forEach(function(e){R.incomes.push({id:e.id,calc_id:c.id,owner_id:me,item:e.item||'',amt:Number(e.amt||0),src:e.src||'',date:e.date||null,customer:e.cust||null,link_page:e.linkPage||null,link_product:e.linkProd||null})});
    }
  });
  var p=S.profile||{};
  R.profile.push({id:me,name:p.name||'',age:p.age?Number(p.age):null,job:p.job||'',stage:p.stage||'',roles:p.roles||[],brand:p.brand||'',email:p.email||myEmail,phone:p.phone||''});
  return R;
}
function idsOf(R){
  function s(a){var o={};a.forEach(function(r){o[r.id]=1});return o}
  return {tasks:s(R.tasks),ideas:s(R.ideas),goals:s(R.goals),phases:s(R.phases),calcs:s(R.calcs),expenses:s(R.expenses),incomes:s(R.incomes),roles:s(R.roles)};
}

/* ---------- server io */
var stripCols={};
function up(table,rows,conflict){
  if(!rows||!rows.length) return Promise.resolve();
  return sb.from(table).upsert(rows,{onConflict:conflict||'id'}).then(function(r){
    if(!r.error) return;
    var msg=(r.error.message||'')+' '+(r.error.details||'')+' '+(r.error.code||'');
    if(!stripCols[table]&&/column|does not exist|schema|PGRST204|42703/i.test(msg)){
      stripCols[table]=true;
      console.warn('sync: '+table+' is missing new columns, retrying without them. Run sql/2026-12-13-features.sql and sql/2026-12-13-income-customers.sql');
      var keep=['sup','customer','link_page','link_product','time'];
      var rows2=rows.map(function(o){var c={};for(var k in o){if(keep.indexOf(k)<0)c[k]=o[k]}return c});
      return sb.from(table).upsert(rows2,{onConflict:conflict||'id'}).then(function(r2){ if(r2.error) throw r2.error; });
    }
    throw r.error;
  });
}
function delIds(table,ids){
  if(!ids||!ids.length) return Promise.resolve();
  return sb.from(table).delete().in('id',ids).then(function(r){ if(r.error) throw r.error; });
}
function fetchAll(){
  var T6=['tasks','ideas','goals','goal_phases','custom_roles','calcs','calc_members','calc_expenses','calc_incomes'];
  var q=[sb.from('profiles').select('*').eq('id',me).maybeSingle()].concat(T6.map(function(tb){return sb.from(tb).select('*')}));
  return Promise.all(q).then(function(res){
    res.forEach(function(r){ if(r.error) throw r.error });
    return {profile:res[0].data,tasks:res[1].data||[],ideas:res[2].data||[],goals:res[3].data||[],phases:res[4].data||[],roles:res[5].data||[],
      calcs:res[6].data||[],members:res[7].data||[],expenses:res[8].data||[],incomes:res[9].data||[]};
  });
}
function srvCount(sv){
  return (sv.tasks.length+sv.ideas.length+sv.goals.length+sv.calcs.length+sv.roles.length+sv.phases.length+sv.expenses.length+sv.incomes.length+(sv.profile?1:0));
}
function applySrv(sv){
  S.tasks=(sv.tasks||[]).map(function(r){return {id:r.id,title:r.title||'',pr:r.pr||'medium',due:r.due||'',time:r.time||'',rep:r.rep||'none',done:!!r.done}});
  S.ideas=(sv.ideas||[]).map(function(r){return {id:r.id,text:r.text||'',conv:!!r.conv}});
  var byGoal={};(sv.phases||[]).forEach(function(p){ (byGoal[p.goal_id]=byGoal[p.goal_id]||[]).push(p) });
  S.goals=(sv.goals||[]).map(function(g){
    var ph=(byGoal[g.id]||[]).sort(function(a,b){return (a.pos||0)-(b.pos||0)}).map(function(p){return {id:p.id,name:p.name||'',s:p.s||'',e:p.e||'',done:!!p.done}});
    return {id:g.id,title:g.title||'',start:g.start_date||'',end:g.end_date||'',phases:ph};
  });
  S.roles=(sv.roles||[]).map(function(r){return {id:r.id,name:r.name||'',tasks:r.tasks||[]}});
  var mem={},exp={},inc={};
  (sv.members||[]).forEach(function(m){ (mem[m.calc_id]=mem[m.calc_id]||[]).push({email:m.email,role:m.role}) });
  (sv.expenses||[]).forEach(function(e){ (exp[e.calc_id]=exp[e.calc_id]||[]).push({id:e.id,item:e.item||'',amt:Number(e.amt||0),from:e.from_place||'',note:e.note||'',cat:e.cat||'',date:e.date||'',sup:e.sup||'',linkPage:e.link_page||'',linkProd:e.link_product||''}) });
  (sv.incomes||[]).forEach(function(e){ (inc[e.calc_id]=inc[e.calc_id]||[]).push({id:e.id,item:e.item||'',amt:Number(e.amt||0),src:e.src||'',date:e.date||'',cust:e.customer||'',linkPage:e.link_page||'',linkProd:e.link_product||''}) });
  if(sv.profile&&sv.profile.status)S.profile.status=sv.profile.status;
  if(sv.profile&&sv.profile.cancelled_at)S.profile.cancelled_at=sv.profile.cancelled_at;
  S.calcs=(sv.calcs||[]).map(function(c){
    return {id:c.id,owner_id:c.owner_id,name:c.name||'',cur:c.cur||'EGP',budget:Number(c.budget||0),limit:Number(c.lim||80),
      cats:c.cats||[],catLimits:c.cat_limits||{},members:mem[c.id]||[],exp:exp[c.id]||[],inc:inc[c.id]||[]};
  });
  if(sv.profile){
    var p=sv.profile;
    S.profile={name:p.name||'',age:p.age||'',job:p.job||'',stage:p.stage||'',roles:p.roles||[],brand:p.brand||'',email:p.email||myEmail,phone:p.phone||''};
  }
  memberSig={};
  S.calcs.forEach(function(c){memberSig[c.id]=JSON.stringify(c.members||[])});
}
function mergeMissing(sv){
  // add rows that exist locally but not on the server (never overwrite either side)
  var added=0;
  function have(arr,id){return arr.some(function(x){return x.id===id})}
  (S.tasks||[]).forEach(function(x){if(!have(sv.tasks,x.id)){sv.tasks.push({id:x.id,user_id:me,title:x.title,pr:x.pr,due:x.due||null,time:x.time||null,rep:x.rep,done:!!x.done});added++}});
  (S.ideas||[]).forEach(function(x){if(!have(sv.ideas,x.id)){sv.ideas.push({id:x.id,user_id:me,text:x.text,conv:!!x.conv});added++}});
  (S.goals||[]).forEach(function(g){
    if(!have(sv.goals,g.id)){sv.goals.push({id:g.id,user_id:me,title:g.title,start_date:g.start||null,end_date:g.end||null});added++}
    (g.phases||[]).forEach(function(p){if(!have(sv.phases,p.id)){sv.phases.push({id:p.id,goal_id:g.id,user_id:me,name:p.name,s:p.s||null,e:p.e||null,done:!!p.done,pos:0});added++}});
  });
  (S.roles||[]).forEach(function(r){if(!have(sv.roles,r.id)){sv.roles.push({id:r.id,user_id:me,name:r.name,tasks:r.tasks||[]});added++}});
  (S.calcs||[]).forEach(function(c){
    if(!have(sv.calcs,c.id)&&(!c.owner_id||c.owner_id===me)){
      sv.calcs.push({id:c.id,owner_id:me,name:c.name,cur:c.cur,budget:c.budget,lim:c.limit,cats:c.cats||[],cat_limits:c.catLimits||{}});
      (c.members||[]).forEach(function(m){sv.members.push({calc_id:c.id,email:(m.email||'').toLowerCase(),role:m.role||'viewer'})});
      (c.exp||[]).forEach(function(e){sv.expenses.push({id:e.id,calc_id:c.id,owner_id:me,item:e.item,amt:e.amt,from_place:e.from||'',note:e.note||'',cat:catName(c,e),date:e.date||null,sup:e.sup||null,link_page:e.linkPage||null,link_product:e.linkProd||null})});
      (c.inc||[]).forEach(function(e){sv.incomes.push({id:e.id,calc_id:c.id,owner_id:me,item:e.item,amt:e.amt,src:e.src||'',date:e.date||null})});
      added++;
    }
  });
  return added;
}

function loadCloud(){
  return fetchAll().then(function(sv){
    var n=srvCount(sv), loc=localCount();
    if(n===0&&loc>0){ importPending=true; ready=true; render(); return; }
    if(n>0&&loc>0){
      var added=mergeMissing(sv);
      applySrv(sv);
      if(S.profile&&S.profile.status==='cancelled'){ try{sb.auth.signOut()}catch(e){}; note(t('cancelledNote')); ready=true; render(); return; }
      importPending = added>0;
      if(added>0) pendingMerge=added;
    } else { applySrv(sv); importPending=false; }
    snap=idsOf(rowsFromState());
    ready=true; localStorage.setItem(KEY,JSON.stringify(S)); render();
    if(importPending) setTimeout(showBanner,60);
  }).catch(function(e){ console.error(e); ready=true; render(); });
}

function syncNow(){
  if(!sb||!sess||!me||importPending) return Promise.resolve();
  if(syncBusy) return Promise.resolve();
  setSync('syncing'); render();
  var R=rowsFromState();
  var prev=snap||idsOf({tasks:[],ideas:[],goals:[],phases:[],calcs:[],expenses:[],incomes:[],roles:[]});
  function gone(tbl,arr){ var cur=idsOf(R)[tbl]; return Object.keys(prev[tbl]||{}).filter(function(id){return !cur[id]}) }
  var chain=Promise.resolve();
  chain=chain.then(function(){return up('profiles',R.profile)})
   .then(function(){return up('tasks',R.tasks)})
   .then(function(){return up('ideas',R.ideas)})
   .then(function(){return up('goals',R.goals)})
   .then(function(){return up('goal_phases',R.phases)})
   .then(function(){return up('custom_roles',R.roles)})
   .then(function(){return up('calcs',R.calcs)})
   .then(function(){return up('calc_members',R.members,'calc_id,email')})
   .then(function(){return up('calc_expenses',R.expenses)})
   .then(function(){return up('calc_incomes',R.incomes)})
   .then(function(){return delIds('tasks',gone('tasks'))})
   .then(function(){return delIds('ideas',gone('ideas'))})
   .then(function(){return delIds('goals',gone('goals'))})
   .then(function(){return delIds('calcs',gone('calcs'))})
   .then(function(){return delIds('custom_roles',gone('roles'))})
   .then(function(){return delIds('calc_expenses',gone('expenses'))})
   .then(function(){return delIds('calc_incomes',gone('incomes'))})
   .then(function(){ return syncMembers(R) })
   .then(function(){ snap=idsOf(R); setSync('ok'); render(); })
   .catch(function(e){ console.error('sync',e); setSync('err'); render(); });
  return chain;
}
function syncMembers(R){
  var mine=(S.calcs||[]).filter(function(c){return calcRoleOf(c)==='owner'});
  var chain=Promise.resolve();
  mine.forEach(function(c){
    var sig=JSON.stringify(c.members||[]);
    if(memberSig[c.id]===sig) return;
    var want=(c.members||[]).map(function(m){return (m.email||'').toLowerCase()});
    chain=chain.then(function(){
      return sb.from('calc_members').select('email').eq('calc_id',c.id).then(function(r){
        if(r.error) throw r.error;
        var have=(r.data||[]).map(function(x){return x.email});
        var drop=have.filter(function(e){return want.indexOf(e)<0});
        if(!drop.length) return;
        return sb.from('calc_members').delete().eq('calc_id',c.id).in('email',drop).then(function(x){if(x.error) throw x.error});
      });
    }).then(function(){ memberSig[c.id]=sig; });
  });
  return chain;
}

/* ---------- auth screen */
function deviceSeed(){
  try{
    var n=navigator||{}, sc=window.screen||{};
    var parts=[n.userAgent||'',n.platform||'',n.language||'',(n.languages||[]).join(','),
      (sc.width||0)+'x'+(sc.height||0)+'x'+(sc.colorDepth||0),
      String(window.devicePixelRatio||1),String(n.hardwareConcurrency||0),String(n.maxTouchPoints||0),
      (function(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''}})()];
    var str=parts.join('|'),h=0;
    for(var i=0;i<str.length;i++){ h=(h*31+str.charCodeAt(i))|0; }
    return Math.abs(h).toString(36);
  }catch(e){ return 'dev'; }
}
function mascotPick(){
  var all=window.CHAR_IMAGES||{}, chosen='';
  try{ chosen=(S&&S.char)||''; }catch(e){}
  if(!chosen){ try{ chosen=JSON.parse(localStorage.getItem('masar.v1')||'{}').char||''; }catch(e){} }
  if(chosen&&all[chosen]) return chosen;
  var ids=['asfour','lovebird','cat','girlb','horsecute','miro','hamoudi','loz','joz'].filter(function(id){return all[id]});
  if(!ids.length) return 'asfour';
  var slot=null; try{ var sv=localStorage.getItem('mc.slot'); slot=(sv===null||sv==='')?null:parseInt(sv,10); }catch(e){}
  if(slot!==null&&!isNaN(slot)){
    var dn=Math.floor(Date.now()/86400000);
    return ids[((slot+dn)%ids.length+ids.length)%ids.length];
  }
  var seed='';
  try{ seed=localStorage.getItem('mc.pseed')||''; if(!seed){ seed=Math.random().toString(36).slice(2,10); localStorage.setItem('mc.pseed',seed); } }catch(e){ seed=''; }
  var day=''; try{ day=new Date().toISOString().slice(0,10); }catch(e){}
  var str=seed+'|'+deviceSeed()+'|'+day, h=0;
  for(var i=0;i<str.length;i++){ h=(h*31+str.charCodeAt(i))|0; }
  return ids[Math.abs(h)%ids.length];
}
function claimPersona(){
  try{ var v=localStorage.getItem('mc.slot'); if(v!==null&&v!=='') return; }catch(e){ return }
  if(!sb) return;
  var dev='';
  try{ dev=localStorage.getItem('mc.pseed')||''; if(!dev){ dev=Math.random().toString(36).slice(2,10); localStorage.setItem('mc.pseed',dev) } }catch(e){ return }
  sb.rpc('claim_persona',{p_device:dev}).then(function(r){
    if(r&&!r.error&&r.data!==null&&r.data!==undefined){
      try{ localStorage.setItem('mc.slot',String(r.data)) }catch(e){}
      if(!sess) render();
    }
  }).catch(function(){});
}
function mascotSrc(){
  var all=window.CHAR_IMAGES||{};
  var m=all[mascotPick()]||all.asfour||{};
  return m.happy||m.celebrate||m.think||m.wait||'';
}
(function(){
  if(document.getElementById('mc-auth-css')) return;
  var st=document.createElement('style'); st.id='mc-auth-css';
  st.textContent=[
  '.mc-auth{position:fixed;inset:0;z-index:999;overflow:auto;background:linear-gradient(170deg,var(--c1) 0%,var(--c2) 38%,var(--c3) 78%,var(--c5) 100%)}',
  '.dark .mc-auth,[data-mode="dark"] .mc-auth{background:linear-gradient(170deg,#1F0A0E 0%,#3A1219 45%,#4E1D26 100%)}',
  '.dark .mc-card,[data-mode="dark"] .mc-card{background:#40161E;border:1px solid rgba(243,236,226,.16);box-shadow:0 26px 60px rgba(0,0,0,.55)}',
  '.dark .mc-card h2,.dark .mc-card b,.dark .mc-card label{color:#F6EFE5}',
  '.dark .mc-card .mut{color:#E2D2BE}',
  '.dark .mc-card .mc-inp input,[data-mode="dark"] .mc-card .mc-inp input{background:rgba(243,236,226,.10)!important;border:1px solid rgba(243,236,226,.30)!important;color:#F6EFE5!important}',
  '.dark .mc-card .mc-inp svg.ic,.dark .mc-card .mc-eye{color:#F3ECE2}',
  '.dark .mc-card .btn.sp,.dark .mc-card .btn[data-act="authgo"],[data-mode="dark"] .mc-card .btn.sp{background:#F3ECE2!important;color:#3A1219!important;border:1px solid #F3ECE2!important;box-shadow:0 8px 20px rgba(0,0,0,.35)!important}',
  '.dark .mc-card .btn.sec,[data-mode="dark"] .mc-card .btn.sec{background:transparent!important;color:#F3ECE2!important;border:1px solid rgba(243,236,226,.35)!important}',
  '.dark .mc-card .lang,[data-mode="dark"] .mc-card .lang{color:#F3ECE2!important;border-color:rgba(243,236,226,.35)!important}',
  '.mc-wrap{position:relative;max-width:420px;margin:0 auto;padding:clamp(196px,34vw,214px) 16px 44px}',
  '.mc-art{position:absolute;left:50%;top:16px;transform:translateX(-50%);width:clamp(118px,32vw,150px);z-index:1;pointer-events:none}',
  '.mc-art img{display:block;width:100%;height:auto;transform:rotate(-4deg);filter:drop-shadow(0 10px 18px rgba(0,0,0,.3))}',
  '.mc-f{position:absolute;display:grid;place-items:center;border-radius:12px;background:var(--c5);border:1px solid rgba(0,0,0,.06);box-shadow:0 6px 14px rgba(0,0,0,.25);color:var(--c1)}',
  '.mc-f svg{width:60%;height:60%}',
  'mc-f1{width:30px;height:30px;left:-34px;top:58px;animation:mcf 5s ease-in-out infinite}',
  'mc-f2{width:26px;height:26px;right:-30px;top:30px;animation:mcf 6.5s ease-in-out infinite .6s}',
  'mc-f3{width:24px;height:24px;right:-22px;bottom:16px;animation:mcf 7.5s ease-in-out infinite 1.2s}',
  '.mc-star{position:absolute;color:var(--c4);opacity:.85;font-size:14px;animation:mcf 4.5s ease-in-out infinite}',
  '.mc-star.s1{left:2%;top:-2px}.mc-star.s2{right:6%;top:-6px;font-size:10px;animation-delay:1s}.mc-star.s3{left:-2%;bottom:2px;font-size:11px;animation-delay:1.6s}',
  '@keyframes mcf{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}',
  '.mc-card{position:relative;z-index:2;background:var(--card);border-radius:26px;padding:22px 18px 20px;box-shadow:0 18px 40px rgba(0,0,0,.22);backdrop-filter:blur(2px)}',
  '.mc-head{display:flex;align-items:center;gap:10px}',
  '.mc-logo{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--c4);color:var(--c1);font-weight:700}',
  '.mc-inp{position:relative;display:block}',
  '.mc-inp svg.ic{position:absolute;inset-inline-start:12px;top:50%;transform:translateY(-50%);width:18px;height:18px;color:var(--mut);opacity:.75;pointer-events:none}',
  '.mc-inp input{padding-inline-start:38px!important}',
  '.mc-eye{position:absolute;inset-inline-end:6px;top:50%;transform:translateY(-50%);width:34px;height:34px;border:0;background:transparent;color:var(--mut);display:grid;place-items:center;cursor:pointer}',
  '.mc-eye svg{width:19px;height:19px}',
  '.mc-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;border:1px solid color-mix(in srgb,var(--c1) 18%,transparent);background:color-mix(in srgb,var(--c5) 70%,transparent);border-radius:14px;padding:11px;font:inherit;font-weight:600;color:var(--c1);cursor:pointer;margin-top:10px}',
  '.mc-sep{display:flex;align-items:center;gap:10px;margin:14px 0 2px;color:var(--mut);font-size:12px}',
  '.mc-sep:before,.mc-sep:after{content:"";flex:1;height:1px;background:color-mix(in srgb,var(--c1) 16%,transparent)}',
  '@media(max-width:420px){.mc-wrap{padding-top:clamp(190px,50vw,204px)}.mc-art{top:8px;width:clamp(118px,34vw,140px)}.mc-card{border-radius:22px;padding:18px 14px}}'
  ].join('');
  document.head.appendChild(st);
})();
/* where a confirmation email should come back to: this same page, path included */
function redirectTarget(){
  var p=location.pathname.replace(/index\.html?$/i,'');
  var last=p.split('/').pop();
  if(last&&last.indexOf('.')<0)p+='/';
  return location.origin+p;
}
function val(id){var e=document.getElementById(id);return e?(e.value||'').trim():''}
var ICON={user:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c1.4-3.4 4.2-5 7.5-5s6.1 1.6 7.5 5"/></svg>',
  lock:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/></svg>',
  mail:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/></svg>',
  phone:'<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="7" y="3.5" width="10" height="17" rx="2.4"/><path d="M11 18h2"/></svg>',
  eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M2.5 12s3.6-6 9.5-6 9.5 6 9.5 6-3.6 6-9.5 6-9.5-6-9.5-6Z"/><circle cx="12" cy="12" r="2.6"/></svg>'};
function eyeBtn(){
  return '<button type="button" class="mc-eye" aria-label="show" onclick="var i=document.getElementById(\'au-pass\');if(!i)return;i.type=i.type===\'password\'?\'text\':\'password\';this.setAttribute(\'aria-pressed\',i.type===\'text\'?\'true\':\'false\')">'+ICON.eye+'</button>';
}
function fld(id,label,icon,type,auto,extra){
  return '<div class="fld"><label for="'+id+'">'+esc(label)+'</label><span class="mc-inp">'+(ICON[icon]||'')+
    '<input id="'+id+'" type="'+(type||'text')+'"'+(auto?' autocomplete="'+auto+'"':'')+(extra||'')+'>'+
    (type==='password'?eyeBtn():'')+'</span></div>';
}
function authScreen(){
  var signup=authMode==='signup', src=mascotSrc();
  return '<div class="mc-auth"><div class="mc-wrap">'+
   '<div class="mc-art">'+(src?'<img src="'+src+'" alt="">':'')+
     '<span class="mc-f mc-f1" style="position:absolute;left:-34px;top:52px;width:32px;height:32px;border-radius:11px;background:#F3ECE2;color:#531B24;display:grid;place-items:center;box-shadow:0 6px 14px rgba(0,0,0,.28)"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10.5" width="14" height="9.5" rx="2.5"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/></svg></span>'+
     '<span class="mc-f mc-f2" style="position:absolute;right:-30px;top:24px;width:28px;height:28px;border-radius:10px;background:#F3ECE2;color:#531B24;display:grid;place-items:center;box-shadow:0 6px 14px rgba(0,0,0,.28)"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6"><path d="m5 13 4.5 4.5L19 7"/></svg></span>'+
     '<span class="mc-f mc-f3" style="position:absolute;right:-22px;bottom:12px;width:26px;height:26px;border-radius:9px;background:#F3ECE2;color:#531B24;display:grid;place-items:center;box-shadow:0 6px 14px rgba(0,0,0,.28)"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6.5h16v9H10l-4 3v-3H4Z"/></svg></span>'+
     '<span class="mc-star s1">&#10022;</span><span class="mc-star s2">&#10022;</span><span class="mc-star s3">&#10022;</span></div>'+
   '<div class="mc-card"><div class="mc-head">'+
   '<b class="sp" style="font-size:20px;letter-spacing:.2px">'+esc(APP_NAME[S.lang])+'</b>'+
   '<button class="lang" data-act="lang">'+(S.lang==='ar'?'English':'عربي')+'</button></div>'+
   '<h2 style="margin:14px 0 2px">'+t(signup?'signup':'loginTitle')+'</h2>'+
   '<p class="mut" style="margin:0 0 10px">'+t('loginSub')+'</p>'+
   (signup?fld('au-name',t('name'),'user','text','name')+fld('au-age',t('age'),'user','number','',' min="10" max="100" inputmode="numeric" placeholder="'+esc(t('agePh'))+'"')+fld('au-phone',t('phone'),'phone','tel','tel',' inputmode="tel"'):'')+
   fld('au-email',t('email'),'mail','email','username')+
   fld('au-pass',t('password'),'lock','password',signup?'new-password':'current-password')+
   (authMsg?'<div class="mut" style="color:var(--bad)">'+esc(authMsg)+'</div>':'')+
   '<div class="row" style="margin-top:14px;gap:8px"><button class="btn sp" data-act="authgo">'+t(signup?'signup':'login')+'</button></div>'+
   (window.MASAR_GOOGLE?'<div class="mc-sep">'+t('orWith')+'</div>'+
     '<button class="mc-go" data-act="authgoogle"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4a4.6 4.6 0 0 1-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3Z"/><path fill="#34A853" d="M12 22c2.7 0 4.9-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1H3.1v2.6A10 10 0 0 0 12 22Z"/><path fill="#FBBC05" d="M6.4 14c-.2-.6-.3-1.3-.3-2s.1-1.4.3-2V7.4H3.1A10 10 0 0 0 2 12c0 1.6.4 3.2 1.1 4.6L6.4 14Z"/><path fill="#EA4335" d="M12 6c1.5 0 2.8.5 3.8 1.5l2.8-2.8A9.6 9.6 0 0 0 12 2 10 10 0 0 0 3.1 7.4L6.4 10C7.2 7.6 9.4 6 12 6Z"/></svg>'+t('googleBtn')+'</button>':'')+
   '<div class="row wrap" style="margin-top:12px;gap:10px"><button class="btn sec sm" data-act="authtoggle">'+t(signup?'haveAccount':'noAccount')+'</button>'+
   (signup?'':'<button class="btn sec sm" data-act="authforgot">'+t('forgot')+'</button>')+'</div>'+
   (importPending?'<p class="mut" style="margin-top:14px">'+t('keepLocal')+'</p>':'')+
   '</div></div></div>';
}
function doAuth(){
  var email=val('au-email'), pass=(document.getElementById('au-pass')||{}).value||'';
  if(!email||!pass){note(t('authNeed'));render();return}
  if(authMode==='signup'){
    var ag=parseInt(val('au-age'),10);
    if(!val('au-name')||!val('au-phone')){note(t('authNeed'));render();return}
    if(!ag||ag<10||ag>100){note(t('ageNeed'));render();return}
  }
  var p = authMode==='signup'
    ? sb.auth.signUp({email:email,password:pass,options:{data:{name:val('au-name'),phone:val('au-phone'),age:parseInt(val('au-age'),10)||null},emailRedirectTo:redirectTarget()}})
    : sb.auth.signInWithPassword({email:email,password:pass});
  p.then(function(r){
    if(r.error){
      var msg=(r.error.message||'');
      note(/confirm/i.test(msg)? t('confirmNeeded') : t('authErr')+' ('+msg+')');
      render(); return;
    }
    if(r.data&&r.data.session){ onSession(r.data.session) }
    else if(authMode==='signup'){ note(t('confirmSent').replace('{email}',email)); render() }
  }).catch(function(e){ note(t('authErr')); render(); });
}
function doForgot(){
  var email=val('au-email');
  if(!email){note(t('resetNeed'));render();return}
  sb.auth.resetPasswordForEmail(email,{redirectTo:location.href.split('#')[0]}).then(function(r){
    note(r.error?(t('authErr')+' ('+r.error.message+')'):t('resetSent')); render();
  });
}
function onSession(s){
  sess=s; me=s.user.id; myEmail=(s.user.email||'').toLowerCase(); ready=false; render();
  loadCloud(); checkAdmin();
}
function boot(){
  if(!ON){ ready=true; return }
  sb=window.supabase.createClient(SBURL,SBKEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  claimPersona();
  function personaRefresh(){ try{ if(!sess) render() }catch(e){} }
  setTimeout(personaRefresh,700);
  window.addEventListener('load',personaRefresh);
  sb.auth.getSession().then(function(r){
    var s=r.data&&r.data.session;
    if(s){ sess=s; me=s.user.id; myEmail=(s.user.email||'').toLowerCase(); checkAdmin(); return loadCloud(); }
    ready=true; render();
  }).catch(function(){ ready=true; render(); });
  setTimeout(function(){ if(!ready && !sess){ ready=true; render(); } },3000);
  sb.auth.onAuthStateChange(function(ev,s){
    if(ev==='PASSWORD_RECOVERY'){ askNewPassword(); return }
    if(ev==='SIGNED_OUT'){ sess=null; me=null; myEmail=''; isAdmin=false; adminChecked=false; ready=true; render(); return }
    if(s&&(!sess||s.user.id!==me)){ onSession(s) }
  });
}
function askNewPassword(){
  open(t('pwNew'),[{n:'pw',l:t('password'),type:'password',req:1}],function(d){
    sb.auth.updateUser({password:d.pw}).then(function(r){ note(r.error?('⚠ '+r.error.message):t('done')); render(); });
  });
}

/* ---------- banner for local data not yet uploaded */
function showBanner(){
  if(!importPending) return;
  var el=document.getElementById('masar-banner');
  if(!el){ el=document.createElement('div'); el.id='masar-banner';
    el.style.cssText='position:fixed;inset-inline:12px;bottom:12px;z-index:50;max-width:560px;margin:auto;background:var(--c5);border-radius:18px;box-shadow:0 8px 24px rgba(0,0,0,.25);padding:14px;border:2px solid var(--c3)';
    document.body.appendChild(el); }
  el.innerHTML='<b>'+t('localDataTitle')+'</b><div class="mut" style="margin:6px 0">'+t('localDataBody')+'</div>'+
    '<div class="row wrap" style="gap:6px;margin:6px 0">'+summaryHTML()+'</div>'+
    '<div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-act="uploadlocal">'+t('uploadBtn')+'</button>'+
    '<button class="btn sec sm" data-act="hidelocal">'+t('laterBtn')+'</button></div>';
}
function hideBanner(){var el=document.getElementById('masar-banner');if(el)el.remove()}

/* ---------- import / export */
function exportData(){
  var payload={app:'masar',v:1,exported_at:new Date().toISOString(),data:S};
  var blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
  var a=document.createElement('a'); a.href=URL.createObjectURL(blob);
  a.download='masar-backup-'+todayS()+'.json'; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
}
function countState(o){
  var c={tasks:(o.tasks||[]).length,ideas:(o.ideas||[]).length,goals:(o.goals||[]).length,calcs:(o.calcs||[]).length,roles:(o.roles||[]).length,items:0};
  (o.calcs||[]).forEach(function(x){c.items+=(x.exp||[]).length+(x.inc||[]).length});
  return c;
}
function handleImportFile(f){
  if(!f) return;
  var rd=new FileReader();
  rd.onload=function(){
    var obj; try{obj=JSON.parse(rd.result)}catch(e){ alert('JSON?'); return }
    var data=obj.data||obj;
    var c=countState(data);
    var added=0;
    function have(arr,id){return (arr||[]).some(function(x){return x.id===id})}
    (data.tasks||[]).forEach(function(x){if(!have(S.tasks,x.id))added++});
    (data.ideas||[]).forEach(function(x){if(!have(S.ideas,x.id))added++});
    (data.goals||[]).forEach(function(x){if(!have(S.goals,x.id))added++});
    (data.calcs||[]).forEach(function(x){if(!have(S.calcs,x.id))added++});
    (data.roles||[]).forEach(function(x){if(!have(S.roles,x.id))added++});
    impPreview={data:data,counts:c,added:added};
    var el=document.createElement('div'); el.id='imp-prev';
    el.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:60;padding:14px';
    el.innerHTML='<div style="background:var(--c5);border-radius:22px;padding:20px;max-width:460px;width:100%">'+
      '<h2>'+t('importTitle')+'</h2>'+
      '<div class="mut" style="margin:8px 0">'+t('importPreview')+':</div>'+
      '<div class="row wrap" style="gap:6px">'+
        '<span class="chip">'+t('tasks')+' '+c.tasks+'</span><span class="chip">'+t('ideas')+' '+c.ideas+'</span>'+
        '<span class="chip">'+t('goals')+' '+c.goals+'</span><span class="chip">'+t('calcs')+' '+c.calcs+'</span>'+
        '<span class="chip">'+t('roles')+' '+c.roles+'</span><span class="chip">'+t('expense')+'/'+t('income')+' '+c.items+'</span>'+
      '</div>'+
      '<div class="mut" style="margin-top:10px">'+t('importNew')+': <b>'+added+'</b> · '+t('keepLocal')+'</div>'+
      '<div class="row" style="gap:8px;margin-top:16px"><button class="btn sp" data-act="impok">'+t('importConfirm')+'</button>'+
      '<button class="btn sec" data-act="impcancel">'+t('cancel')+'</button></div></div>';
    document.body.appendChild(el);
  };
  rd.readAsText(f);
}
function commitImport(){
  var p=impPreview; if(!p) return;
  var d=p.data, added=0;
  function have(arr,id){return (arr||[]).some(function(x){return x.id===id})}
  (d.tasks||[]).forEach(function(x){if(!have(S.tasks,x.id)){S.tasks.push(x);added++}});
  (d.ideas||[]).forEach(function(x){if(!have(S.ideas,x.id)){S.ideas.push(x);added++}});
  (d.goals||[]).forEach(function(g){if(!have(S.goals,g.id)){S.goals.push(g);added++}});
  (d.calcs||[]).forEach(function(c){if(!have(S.calcs,c.id)){S.calcs.push(c);added++}});
  (d.roles||[]).forEach(function(r){if(!have(S.roles,r.id)){S.roles.push(r);added++}});
  if(!S.profile||!(S.profile.name||S.profile.phone)){ if(d.profile) S.profile=d.profile }
  impPreview=null; var el=document.getElementById('imp-prev'); if(el) el.remove();
  save(); render(); syncNow();
  note(t('done')+': '+added); render();
}

/* ---------- settings card */
function cloudCard(){
  if(!ON) return '<div class="card"><h2>'+t('cloud')+'</h2><div class="mut">'+t('cloudOff')+'</div></div>';
  var st=syncErr?t('syncFail'):(syncBusy?t('syncing'):t('synced'));
  return '<div class="card"><h2>'+t('cloud')+'</h2>'+
    '<div class="mut">'+t('signedInAs')+': <b>'+esc(myEmail)+'</b>'+(isAdmin?' · <b>'+t('adminBadge')+'</b>':'')+'</div>'+
    '<div class="mut">'+st+(lastSync?' · '+new Date(lastSync).toLocaleTimeString(loc2()):'')+'</div>'+
    (importPending?'<div class="card" style="background:var(--c3);margin-top:10px"><b>'+t('localDataTitle')+'</b><div class="row wrap" style="gap:6px;margin:6px 0">'+summaryHTML()+'</div><button class="btn sm" data-act="uploadlocal">'+t('uploadBtn')+'</button></div>':'')+
    '<div class="row wrap" style="margin-top:10px;gap:8px">'+
      '<button class="btn sec sm" data-act="syncnow">'+t('syncNow')+'</button>'+
      '<button class="btn sec sm" data-act="cancelme" style="color:var(--bad)">'+t('cancelMine')+'</button>'+
      '<button class="btn sec sm" data-act="exportdata">'+t('exportBtn')+'</button>'+
      '<button class="btn sec sm" data-act="importpick">'+t('importBtn')+'</button>'+
      '<button class="btn danger sm" data-act="signout">'+t('signOut')+'</button></div>'+
    '<input type="file" id="imp-file" accept="application/json,.json" style="display:none">'+
    '<p class="mut" style="margin-top:10px">'+t('keepLocal')+'</p></div>';
}

/* ---------- owner-only export of every account */
var isAdmin=false, adminChecked=false;
function checkAdmin(){
  if(!ON||!sb||!sess){ isAdmin=false; adminChecked=false; return }
  sb.rpc('masar_is_admin').then(function(r){
    var v=!r.error&&r.data===true, was=isAdmin;
    isAdmin=v; adminChecked=true;
    if(v!==was) render();
  }).catch(function(){ isAdmin=false; adminChecked=true });
}
var EXP_HEAD=['الاسم','السن','الموبايل','الإيميل','الوظيفة','تاريخ التسجيل'];
function expWhen(s){
  if(!s) return '';
  var d=new Date(s); if(isNaN(d.getTime())) return String(s);
  function p(n){return (n<10?'0':'')+n}
  return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
}
function expRows(data){
  return (data||[]).map(function(x){
    return [x.name||'', (x.age==null?'':String(x.age)), x.phone||'', x.email||'', x.job||'', expWhen(x.created_at)];
  });
}
function expCsv(rows){
  function q(v){ v=String(v==null?'':v); return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v }
  return '\ufeff'+[EXP_HEAD].concat(rows).map(function(r){return r.map(q).join(',')}).join('\r\n');
}
function expSave(name,mime,payload){
  var blob=new Blob([payload],{type:mime});
  var a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
}
function expRun(kind){
  if(!sb||!sess) return;
  var meta=document.getElementById('exp-meta');
  if(meta) meta.textContent=t('loading');
  sb.rpc('export_profiles').then(function(r){
    if(r.error){ if(meta) meta.textContent=t('expErr')+' ('+r.error.message+')'; return }
    var rows=expRows(r.data), n=rows.length, day=todayS();
    if(kind==='csv'){
      expSave('masar-accounts-'+day+'.csv','text/csv;charset=utf-8',expCsv(rows));
    } else {
      var nums=rows.map(function(r){
        var out=r.slice(), a=parseInt(out[1],10);
        out[1]=(isFinite(a)&&String(a)===String(out[1]).trim())?a:out[1];
        return out;
      });
      expSave('masar-accounts-'+day+'.xlsx','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',xlsxBytes(EXP_HEAD,nums,'Accounts'));
    }
    if(meta) meta.textContent=t('expDone').replace('{n}',n);
  }).catch(function(){ if(meta) meta.textContent=t('expErr') });
}
/* minimal .xlsx writer: store-only zip + inline strings, right-to-left sheet */
function xlsxBytes(header,rows,sheetName){
  var T=(function(){var t=new Int32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c}return t})();
  function crc32(u8){var c=-1;for(var i=0;i<u8.length;i++)c=T[(c^u8[i])&0xFF]^(c>>>8);return (c^-1)>>>0}
  function bytes(s){return new TextEncoder().encode(s)}
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function col(i){var s='';i++;while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}
  function put16(a,v){a.push(v&255,(v>>8)&255)}
  function put32(a,v){a.push(v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255)}
  var body='', all=[header].concat(rows);
  all.forEach(function(row,ri){
    body+='<row r="'+(ri+1)+'">';
    (row||[]).forEach(function(v,ci){
      var ref=col(ci)+(ri+1);
      if(typeof v==='number'&&isFinite(v)) body+='<c r="'+ref+'"><v>'+v+'</v></c>';
      else body+='<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';
    });
    body+='</row>';
  });
  var W='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  var sheet='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="'+W+'">'+
    '<sheetViews><sheetView rightToLeft="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>'+
    '<sheetFormatPr defaultRowHeight="16"/><cols><col min="1" max="1" width="26" customWidth="1"/><col min="2" max="2" width="8" customWidth="1"/>'+
    '<col min="3" max="3" width="18" customWidth="1"/><col min="4" max="4" width="30" customWidth="1"/><col min="5" max="5" width="22" customWidth="1"/>'+
    '<col min="6" max="6" width="20" customWidth="1"/></cols><sheetData>'+body+'</sheetData></worksheet>';
  var files=[
    ['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
    ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="'+W+'" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="'+esc(sheetName||'Sheet1')+'" sheetId="1" r:id="rId1"/></sheets></workbook>'],
    ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="'+W+'"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/></cellXfs></styleSheet>'],
    ['xl/worksheets/sheet1.xml',sheet]
  ];
  var parts=[], central=[], offset=0;
  files.forEach(function(f){
    var name=bytes(f[0]), data=bytes(f[1]), crc=crc32(data), lh=[], ch=[];
    put32(lh,0x04034b50); put16(lh,20); put16(lh,0x0800); put16(lh,0); put16(lh,0); put16(lh,0);
    put32(lh,crc); put32(lh,data.length); put32(lh,data.length); put16(lh,name.length); put16(lh,0);
    parts.push(new Uint8Array(lh),name,data);
    put32(ch,0x02014b50); put16(ch,20); put16(ch,20); put16(ch,0x0800); put16(ch,0); put16(ch,0); put16(ch,0);
    put32(ch,crc); put32(ch,data.length); put32(ch,data.length); put16(ch,name.length); put16(ch,0); put16(ch,0);
    put16(ch,0); put16(ch,0); put32(ch,0); put32(ch,offset);
    central.push(new Uint8Array(ch),name);
    offset+=lh.length+name.length+data.length;
  });
  var cdSize=central.reduce(function(a,b){return a+b.length},0), eo=[];
  put32(eo,0x06054b50); put16(eo,0); put16(eo,0); put16(eo,files.length); put16(eo,files.length);
  put32(eo,cdSize); put32(eo,offset); put16(eo,0);
  var seq=parts.concat(central,[new Uint8Array(eo)]), total=seq.reduce(function(a,b){return a+b.length},0);
  var out=new Uint8Array(total), p=0;
  seq.forEach(function(b){out.set(b,p);p+=b.length});
  return out;
}
var adminRows=null, adminBusy=false, adminKick=false, cancelArmed=false;
function adminPanel(){
  if(!isAdmin) return '';
  if(adminRows===null&&!adminKick){ adminKick=true; setTimeout(function(){ try{A.aload()}catch(e){} }, 30); }
  var rows=adminRows, body;
  if(!rows) body='<div class="mut">'+t('adminBody')+'</div>';
  else if(!rows.length) body='<div class="mut">'+t('adminEmpty')+'</div>';
  else body=rows.map(function(u){
    var st=u.status||'active', canc=st==='cancelled';
    return '<div class="item"><div class="sp"><b>'+esc(u.name||'—')+'</b>'+
      '<div class="mut" style="direction:ltr;text-align:start">'+esc(u.email||'')+'</div>'+
      '<div class="mut">'+esc(u.phone||'—')+(u.age?' · '+u.age:'')+' · '+expWhen(u.created_at)+'</div>'+
      '<div class="row wrap" style="gap:6px;margin-top:4px"><span class="chip '+(canc?'bad':'ok')+'">'+t(canc?'stCancelled':'stActive')+'</span>'+
      (canc&&u.cancelled_at?'<span class="mut">'+expWhen(u.cancelled_at)+'</span>':'')+'</div></div>'+
      '<button class="btn sec sm" data-act="astatus" data-id="'+u.id+'" data-v="'+(canc?'active':'cancelled')+'">'+(canc?t('stRestore'):t('stCancel'))+'</button></div>';
  }).join('');
  return '<div class="card"><div class="row"><h2 class="sp" style="margin:0">'+t('adminPanel')+'</h2>'+
    '<button class="btn sec sm" data-act="aload">'+(rows?t('adminRefresh'):t('adminShow'))+'</button></div>'+
    (rows?'<div class="mut">'+t('adminCount').replace('{n}',rows.length)+'</div>':'')+body+'</div>';
}

/* ---------- web push ---------- */
var VAPID_PUBLIC='BHdnrxZ0A_3DmLcY60zXpNbr1P2V0DwO1rTqVemRfV3nEU5S4HtiMIil1kzaZssMFReVY0x5A0ovC5HxNfhYr1w';
function b64uToU8(s){
  var t=String(s).replace(/-/g,'+').replace(/_/g,'/');
  while(t.length%4)t+='=';
  var bin=atob(t), out=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)out[i]=bin.charCodeAt(i);
  return out;
}
function pushSupported(){ return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window) }
function pushSubscribe(){
  if(!ON||!sess) return Promise.resolve({ok:false,reason:'signed-out'});
  if(!pushSupported()) return Promise.resolve({ok:false,reason:'unsupported'});
  return Notification.requestPermission().then(function(perm){
    if(perm!=='granted') return {ok:false,reason:perm};
    return navigator.serviceWorker.ready.then(function(reg){
      return reg.pushManager.getSubscription().then(function(ex){
        return ex || reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64uToU8(VAPID_PUBLIC)});
      });
    }).then(function(sub){
      var j=sub.toJSON();
      return sb.from('push_subscriptions').upsert({
        endpoint:j.endpoint, user_id:me, p256dh:j.keys.p256dh, auth:j.keys.auth,
        ua:(navigator.userAgent||'').slice(0,300)
      },{onConflict:'endpoint'}).then(function(r){
        if(r.error) throw r.error;
        return {ok:true,endpoint:j.endpoint};
      });
    });
  }).catch(function(e){ return {ok:false,reason:String((e&&e.message)||e)} });
}
function pushUnsubscribe(){
  if(!pushSupported()) return Promise.resolve({ok:false});
  return navigator.serviceWorker.ready.then(function(reg){
    return reg.pushManager.getSubscription();
  }).then(function(sub){
    if(!sub) return {ok:true};
    var ep=sub.endpoint;
    return sb.from('push_subscriptions').delete().eq('endpoint',ep).then(function(){ return sub.unsubscribe() })
      .then(function(){ return {ok:true} });
  }).catch(function(){ return {ok:false} });
}

/* ---------- account ---------- */
function cancelAccount(){
  if(!ON||!sess) return Promise.resolve({ok:false});
  return sb.rpc('cancel_my_account').then(function(r){
    if(r.error) return {ok:false,reason:r.error.message};
    return sb.auth.signOut().then(function(){ return {ok:true} });
  }).catch(function(e){ return {ok:false,reason:String((e&&e.message)||e)} });
}

function exportPanel(){
  if(!isAdmin) return '';
  return '<div class="card"><h2>'+t('expTitle')+'</h2><div class="mut">'+t('expBody')+'</div>'+
    '<div class="row wrap" style="gap:8px;margin-top:10px">'+
    '<button class="btn sm" data-act="excsv">'+t('expCsv')+'</button>'+
    '<button class="btn sec sm" data-act="exxlsx">'+t('expXlsx')+'</button></div>'+
    '<div class="mut" id="exp-meta" style="margin-top:8px"></div></div>';
}

/* ---------- personas (custom roles) */
function tplList2(){
  var r=S.profile.roles||[], out=[];
  r.forEach(function(k){
    if(k.indexOf('custom:')===0){
      var cr=(S.roles||[]).filter(function(x){return x.id===k.slice(7)})[0];
      if(cr)(cr.tasks||[]).forEach(function(x){out.push({ar:x.t,en:x.t,pr:x.pr||'medium'})});
    } else {
      var src=(k==='student'?(TPLS[S.profile.stage||'uni']||[]):(TPL[k]||[]));
      src.forEach(function(x){out.push(x)});
    }
  });
  return out;
}
function personaChips(){
  var sel=S.profile.roles||[];
  var chips=(S.roles||[]).map(function(r){
    var on=sel.indexOf('custom:'+r.id)>=0;
    return '<button style="padding:8px 14px;border-radius:16px;font-size:13px;font-weight:700;'+(on?'background:var(--c1);color:var(--c5)':'background:var(--c4);color:var(--c1)')+'" data-act="trole" data-k="custom:'+r.id+'">'+esc(r.name)+'</button>';
  }).join('');
  return chips+'<button class="btn sec sm" data-act="newrole">'+t('newRole')+'</button>';
}
function personaEditors(){
  var sel=(S.profile.roles||[]).filter(function(k){return k.indexOf('custom:')===0});
  return sel.map(function(k){
    var r=(S.roles||[]).filter(function(x){return x.id===k.slice(7)})[0]; if(!r) return '';
    var rows=(r.tasks||[]).map(function(x,i){
      return '<div class="item"><span class="sp">'+esc(x.t)+'</span><span class="chip '+(x.pr||'medium')+'">'+t(x.pr||'medium')+'</span>'+
        '<button class="btn sec sm" data-act="delroletask" data-r="'+r.id+'" data-i="'+i+'">✕</button></div>';
    }).join('')||('<div class="mut">'+t('noRoleTasks')+'</div>');
    return '<div class="card" style="margin-top:10px;background:var(--c4)"><div class="row"><b class="sp">'+esc(r.name)+'</b>'+
      '<button class="btn sec sm" data-act="delrole" data-id="'+r.id+'">'+t('delRole')+'</button></div>'+rows+
      '<button class="btn sm" style="margin-top:8px" data-act="roletask" data-id="'+r.id+'">'+t('addRoleTask')+'</button></div>';
  }).join('');
}

/* ---------- hooks into the app */
var _render=render;
render=function(){
  if(ON && !DEMO){
    var app=document.getElementById('app');
    if(!ready){ app.innerHTML='<div style="display:grid;place-items:center;min-height:60vh"><div class="mut">'+t('loading')+'</div></div>'; return }
    if(!sess){ app.innerHTML=authScreen(); return }
  }
  _render();
  if(importPending) showBanner();
};
var _save=save;
save=function(){ _save(); if(ON&&sess&&!importPending){ clearTimeout(syncTimer); syncTimer=setTimeout(function(){syncNow()},900); } };

var _vSettings=vSettings;
vSettings=function(){
  var html=_vSettings();
  var card=cloudCard()+(cancelArmed?'<div class="card" style="border:2px solid var(--bad)"><b>'+t('cancelConfirm')+'</b><div class="mut">'+t('cancelMineSub')+'</div><div class="row wrap" style="gap:8px;margin-top:10px"><button class="btn sm" style="background:var(--bad)" data-act="cancelme2">'+t('cancelYes')+'</button><button class="btn sec sm" data-act="cancelno">'+t('cancelNo')+'</button></div></div>':'')+exportPanel()+adminPanel();
  var i=html.indexOf('<div class="card"><h2>'+t('mode')+'</h2>');
  if(i<0) return html+card;
  return html.slice(0,i)+card+html.slice(i);
};
tplList=tplList2;

Object.assign(A,{
  aload:function(){ if(adminBusy) return; adminBusy=true; adminKick=true; sb.rpc('admin_list_users').then(function(r){ adminRows=r.error?[]:(r.data||[]); adminBusy=false; render() }).catch(function(){ adminRows=[]; adminBusy=false; render() }) },
  astatus:function(d){ if(!sb) return; sb.rpc('admin_set_status',{target:d.id,new_status:d.v}).then(function(r){
      if(r.error){ note(r.error.message); render(); return }
      return sb.rpc('admin_list_users').then(function(r2){ adminRows=r2.data||[]; render() });
    }) },
  cancelme:function(){ cancelArmed=true; render() },
  cancelno:function(){ cancelArmed=false; render() },
  cancelme2:function(){ cancelArmed=false;
    if(!window.masarCloud) return;
    window.masarCloud.cancelAccount().then(function(r){
      note(r&&r.ok?t('cancelledNote'):t('cancelFail')); render();
    });
  },
  authtoggle:function(){ authMode=(authMode==='signup'?'login':'signup'); note(''); render(); },
  authgoogle:function(){ if(!sb){ note(t('authErr')); render(); return }
    var back=location.origin+location.pathname;
    sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:back,queryParams:{prompt:'select_account'}}}).then(function(r){
      if(r.error){ note(t('authErr')+' ('+r.error.message+')'); render() }
    }).catch(function(){ note(t('authErr')); render() }); },
  authgo:function(){ doAuth(); },
  authforgot:function(){ doForgot(); },
  signout:function(){ hideBanner(); sb.auth.signOut().then(function(){ sess=null; me=null; ready=true; render(); }); },
  syncnow:function(){ syncNow(); },
  exportdata:function(){ exportData(); },
  excsv:function(){ expRun('csv') },
  exxlsx:function(){ expRun('xlsx') },
  importpick:function(){ var i=document.getElementById('imp-file'); if(i) i.click(); },
  impok:function(){ commitImport(); },
  impcancel:function(){ impPreview=null; var el=document.getElementById('imp-prev'); if(el) el.remove(); },
  uploadlocal:function(){ importPending=false; hideBanner(); snap=null; save(); syncNow(); note(t('uploaded')); render(); },
  hidelocal:function(){ hideBanner(); },
  newrole:function(){ open(t('newRole'),[{n:'name',l:t('roleName'),req:1}],function(d){
      var name=(d.name||'').trim(); if(!name) return;
      S.roles=S.roles||[]; var r={id:uid(),name:name,tasks:[]}; S.roles.push(r);
      S.profile.roles=S.profile.roles||[]; S.profile.roles.push('custom:'+r.id); tsel={};
    }); },
  delrole:function(d){ S.roles=(S.roles||[]).filter(function(r){return r.id!==d.id});
      S.profile.roles=(S.profile.roles||[]).filter(function(k){return k!=='custom:'+d.id}); tsel={}; },
  roletask:function(d){ var r=(S.roles||[]).filter(function(x){return x.id===d.id})[0]; if(!r) return;
      open(t('addRoleTask'),[{n:'t',l:t('title'),req:1},{n:'pr',l:t('priority'),type:'select',o:prOpts(),v:'medium'}],function(x){
        if(!(x.t||'').trim()) return; r.tasks=r.tasks||[]; r.tasks.push({t:x.t.trim(),pr:x.pr||'medium'}); tsel={};
      }); },
  delroletask:function(d){ var r=(S.roles||[]).filter(function(x){return x.id===d.r})[0]; if(!r) return;
      r.tasks=(r.tasks||[]).filter(function(x,i){return i!==+d.i}); tsel={}; }
});

document.addEventListener('change',function(e){
  if(e.target&&e.target.id==='imp-file'&&e.target.files&&e.target.files[0]) handleImportFile(e.target.files[0]);
});
document.addEventListener('focus',function(){ if(ON&&sess&&!importPending&&Date.now()-lastSync>120000) syncNow(); },true);
document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible'&&ON&&sess&&!importPending&&Date.now()-lastSync>60000) syncNow(); });

window.calcRoleOf=calcRoleOf;

/* ---------- shared tasks */
function eventsFeed(){
 return fetch(SBURL+'/rest/v1/events_feed?id=eq.1&select=updated,items',
  {headers:{'apikey':SBKEY,'Authorization':'Bearer '+SBKEY}})
  .then(function(r){return r.json()}).then(function(a){
   if(!a||!a[0]||!a[0].items||!a[0].items.length) return null;
   return {updated:a[0].updated,items:a[0].items,count:a[0].items.length};
  });
}
function bizEventsFeed(){
 return fetch(SBURL+'/rest/v1/biz_events?select=id,field,title_ar,title_en,starts_on,ends_on,city,venue,fee,fee_note,url,source_name,source_url,note,updated_at&active=is.true&order=starts_on.asc',
  {headers:{'apikey':SBKEY,'Authorization':'Bearer '+SBKEY}})
  .then(function(r){return r.json()}).then(function(a){
   if(!Array.isArray(a)||!a.length) return {updated:'',items:[],count:0};
   var upd=a.map(function(x){return (x.updated_at||'').slice(0,10)}).sort().pop()||'';
   return {updated:upd,items:a,count:a.length};
  });
}
function myShares(){
 if(!sb||!me) return Promise.resolve([]);
 return sb.from('task_shares').select('*').eq('owner_id',me).eq('revoked',false).order('created_at',{ascending:false})
  .then(function(r){ return r.data||[] });
}
function shareTask(taskId,email,role,opts){
 if(!sb||!me) return Promise.reject(new Error('no session'));
 opts=opts||{};
 return sb.rpc('share_task_create',{p_task:String(taskId),p_email:(email||'').trim(),p_role:role||'view',
   p_public:!!opts.pub,p_expires:opts.expires||null,p_repeat:opts.repeat||'none',p_summary:opts.summary||'none'})
  .then(function(r){ if(r.error) throw r.error; return r.data });
}
function sharesForMe(){
 if(!sb||!me) return Promise.resolve([]);
 return sb.rpc('shares_for_me').then(function(r){ return r.data||[] });
}
function revokeShare(token){
 if(!sb||!me) return Promise.reject(new Error('no session'));
 return sb.from('task_shares').update({revoked:true}).eq('token',token).eq('owner_id',me).then(function(r){ if(r.error) throw r.error; return true });
}
function shareToggle(token,stepId,done){
 if(!sb||!me) return Promise.reject(new Error('no session'));
 return sb.rpc('share_step_toggle',{p_token:token,p_step:stepId,p_done:!!done}).then(function(r){ if(r.error) throw r.error; return r.data });
}
function stepsFor(taskId){
 if(!sb||!me) return Promise.resolve([]);
 return sb.from('task_steps').select('*').eq('task_id',String(taskId)).order('pos',{ascending:true})
  .then(function(r){ return r.data||[] });
}
function addStep(taskId,text,pos){
 if(!sb||!me) return Promise.reject(new Error('no session'));
 return sb.from('task_steps').insert({task_id:String(taskId),text:String(text),pos:Number(pos)||0}).select().then(function(r){ if(r.error) throw r.error; return (r.data&&r.data[0]) });
}
function setStep(id,done){
 if(!sb||!me) return Promise.reject(new Error('no session'));
 return sb.from('task_steps').update({done:!!done,done_by:me,done_at:done?new Date().toISOString():null}).eq('id',id).then(function(r){ if(r.error) throw r.error; return true });
}
function delStep(id){
 if(!sb||!me) return Promise.reject(new Error('no session'));
 return sb.from('task_steps').delete().eq('id',id).then(function(r){ if(r.error) throw r.error; return true });
}

window.masarCloud={cloudCard:cloudCard,personaChips:personaChips,personaEditors:personaEditors,sync:syncNow,adminPanel:adminPanel,push:{supported:pushSupported,subscribe:pushSubscribe,unsubscribe:pushUnsubscribe},cancelAccount:cancelAccount,isAdmin:function(){return isAdmin},email:function(){return myEmail},eventsFeed:eventsFeed,bizEvents:bizEventsFeed,shares:{list:myShares,create:shareTask,revoke:revokeShare,steps:stepsFor,addStep:addStep,setStep:setStep,delStep:delStep,forMe:sharesForMe,toggle:shareToggle}};
window.MASAR_ME=function(){return {email:myEmail,admin:isAdmin}};
window.gateAuth=function(){ return false };
S.roles=S.roles||[];
boot();
})();
