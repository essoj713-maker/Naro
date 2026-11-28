import { SafeAreaView, StatusBar } from 'react-native';
import { WebView } from 'react-native-webview';

const html = String.raw`<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<title>Nero Mobaile</title>
<style>
*{box-sizing:border-box;margin:0;padding:0;font-family:system-ui,sans-serif;user-select:none}
body{background:#10132b;color:#fff;overflow:hidden;height:100vh}
.scr{position:fixed;inset:0;display:none;overflow:auto;padding:20px;text-align:center;background:linear-gradient(160deg,#1b1f4b,#4a1d6b)}
.scr.on{display:block}
h1{font-size:34px;margin:14px;color:#ffd23f}
input,select{width:100%;max-width:340px;padding:12px;margin:6px;border-radius:12px;border:0;font-size:16px;color:#111;user-select:text}
button{padding:12px 18px;margin:5px;border:0;border-radius:12px;background:#ff5d8f;color:#fff;font-size:16px;font-weight:bold}
.card{background:#ffffff1c;border-radius:14px;padding:12px;margin:10px auto;max-width:360px;line-height:1.9}
#game{padding:0;overflow:hidden}
canvas{display:block;touch-action:none}
#hud{position:fixed;top:6px;right:6px;left:6px;background:#000a;border-radius:10px;padding:6px;font-size:13px;line-height:1.7}
#bar{position:fixed;top:74px;right:6px;left:6px;display:flex;flex-wrap:wrap}
#bar button{padding:8px 10px;font-size:13px;margin:2px}
#pad{position:fixed;bottom:20px;left:20px;width:140px;height:140px;border-radius:50%;background:#fff2;touch-action:none}
#act{position:fixed;bottom:40px;right:20px;width:90px;height:90px;border-radius:50%;font-size:34px}
#pray{z-index:9;background:#063b2d;padding-top:25vh}
#pray h1{font-size:44px;line-height:1.8}
</style>
</head>
<body>

<div id="login" class="scr on">
  <h1>🎮 Nero Mobaile</h1>
  <div class="card">مدينتك وعالمك المفتوح 🌍</div>
  <input id="u" placeholder="اسم المستخدم" autocapitalize="off">
  <input id="p" type="password" placeholder="كلمة السر">
  <div><button onclick="login()">دخول</button><button onclick="register()">تسجيل جديد</button></div>
  <p id="msg"></p>
</div>

<div id="wait" class="scr">
  <h1>⏳ اصبر</h1>
  <div class="card">لحد ما الـ Joo مطور اللعبة يقبلك</div>
  <div class="card">اشتراك الشهر: <b>5 جنيه</b><br>حوّل على الرقم:<br><b dir="ltr" style="font-size:22px">01121808240</b><br>وابعت لـ Joo اسم المستخدم وإثبات التحويل</div>
  <button onclick="show('login')">رجوع</button>
</div>

<div id="admin" class="scr">
  <h1>👑 إدارة Joo</h1>
  <div id="list"></div>
  <button onclick="startGame()">▶️ العب</button>
  <button onclick="show('login')">خروج</button>
</div>

<div id="game" class="scr">
  <canvas id="c"></canvas>
  <div id="hud"></div>
  <div id="bar">
    <button onclick="openMap('egypt')">🛣️ عواصم مصر</button>
    <button onclick="openMap('world')">✈️ المطار</button>
    <button onclick="mission()">📦 مهمة</button>
    <button onclick="race()">🏁 سباق</button>
    <button onclick="prayNow()">🕌 تجربة الصلاة</button>
  </div>
  <div id="pad"></div>
  <button id="act" onclick="toggleCar()">🚗</button>
</div>

<div id="travel" class="scr">
  <h1 id="ttl"></h1>
  <select id="dest"></select><br>
  <button onclick="go()">سافر</button><button onclick="show('game')">رجوع</button>
</div>

<div id="pray" class="scr">
  <h1>🕌<br>الله أكبر الله أكبر<br><span id="pname"></span></h1>
  <p>اللعبة واقفة لحد ما تخلص صلاتك</p><br>
  <button onclick="donePray()">✅ خلصت الصلاة</button>
</div>

<script>
var $ = function(id){ return document.getElementById(id); };
function load(k, d){ try { return JSON.parse(localStorage.getItem(k)) || d; } catch(e){ return d; } }
function save(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
var users = load('users', {}), current = '', isAdmin = false;
var MONTH = 30*24*3600*1000;

function show(id){
  var s = document.querySelectorAll('.scr');
  for (var i=0;i<s.length;i++) s[i].classList.toggle('on', s[i].id===id);
}
function hash(s){ var h=5381; for(var i=0;i<s.length;i++) h=((h*33)^s.charCodeAt(i))>>>0; return h; }
var ADMIN = hash('youssef:Yossefjoo1111');

function register(){
  var n=$('u').value.trim().toLowerCase(), p=$('p').value;
  if(n.length<3 || p.length<6){ $('msg').textContent='الاسم 3 حروف والسر 6 على الأقل'; return; }
  if(n==='youssef' || users.hasOwnProperty(n)){ $('msg').textContent='الاسم مستخدم'; return; }
  users[n]={h:hash(p), until:0}; save('users',users); show('wait');
}
function login(){
  var n=$('u').value.trim().toLowerCase(), p=$('p').value;
  $('p').value='';
  if(hash(n+':'+p)===ADMIN){ isAdmin=true; current='Joo'; renderAdmin(); show('admin'); return; }
  var x = users.hasOwnProperty(n) ? users[n] : null;
  if(!x || x.h!==hash(p)){ $('msg').textContent='بيانات غلط'; return; }
  if(x.until < Date.now()){ show('wait'); return; }
  isAdmin=false; current=n; startGame();
}
function renderAdmin(){
  var box=$('list'); box.innerHTML='';
  var names=Object.keys(users);
  if(!names.length) box.textContent='مفيش طلبات لسه';
  names.forEach(function(n){
    var d=document.createElement('div'); d.className='card';
    var on=users[n].until>Date.now();
    d.textContent=n+' — '+(on?'✅ مشترك':'⏳ مستني')+' ';
    var b=document.createElement('button');
    b.textContent=on?'إلغاء':'قبول شهر';
    b.onclick=function(){ users[n].until=on?0:Date.now()+MONTH; save('users',users); renderAdmin(); };
    d.appendChild(b); box.appendChild(d);
  });
}

// محافظات مصر: الاسم، خط العرض، خط الطول
var EG = [['القاهرة',30.04,31.24],['الجيزة',30.01,31.21],['الإسكندرية',31.20,29.92],['بنها',30.46,31.18],['طنطا',30.79,31.00],['المنصورة',31.04,31.38],['الزقازيق',30.59,31.50],['شبين الكوم',30.55,31.01],['كفر الشيخ',31.11,30.94],['دمنهور',31.04,30.47],['دمياط',31.42,31.81],['بورسعيد',31.27,32.30],['الإسماعيلية',30.60,32.27],['السويس',29.97,32.55],['الفيوم',29.31,30.84],['بني سويف',29.07,31.10],['المنيا',28.11,30.75],['أسيوط',27.18,31.18],['سوهاج',26.56,31.69],['قنا',26.16,32.73],['الأقصر',25.69,32.64],['أسوان',24.09,32.90],['الغردقة',27.26,33.81],['الخارجة',25.45,30.55],['مرسى مطروح',31.35,27.24],['العريش',31.13,33.80],['الطور',28.24,33.62]];

var WORLD = ('مصر:القاهرة,السعودية:الرياض,الإمارات:أبوظبي,الكويت:الكويت,قطر:الدوحة,البحرين:المنامة,عمان:مسقط,اليمن:صنعاء,العراق:بغداد,سوريا:دمشق,لبنان:بيروت,الأردن:عمّان,فلسطين:القدس,ليبيا:طرابلس,تونس:تونس,الجزائر:الجزائر,المغرب:الرباط,موريتانيا:نواكشوط,السودان:الخرطوم,الصومال:مقديشو,جيبوتي:جيبوتي,جزر القمر:موروني,'
+'تركيا:أنقرة,إيران:طهران,أفغانستان:كابل,باكستان:إسلام آباد,الهند:نيودلهي,بنغلاديش:دكا,نيبال:كاتماندو,بوتان:تيمفو,سريلانكا:سري جاياواردنابورا كوتي,المالديف:ماليه,الصين:بكين,اليابان:طوكيو,كوريا الجنوبية:سول,كوريا الشمالية:بيونغ يانغ,منغوليا:أولان باتور,تايلاند:بانكوك,فيتنام:هانوي,لاوس:فيينتيان,كمبوديا:بنوم بنه,ميانمار:نايبيداو,ماليزيا:كوالالمبور,سنغافورة:سنغافورة,إندونيسيا:جاكرتا,الفلبين:مانيلا,بروناي:بندر سري بكاوان,تيمور الشرقية:ديلي,'
+'كازاخستان:أستانا,أوزبكستان:طشقند,تركمانستان:عشق آباد,طاجيكستان:دوشنبه,قيرغيزستان:بيشكيك,أذربيجان:باكو,أرمينيا:يريفان,جورجيا:تبليسي,قبرص:نيقوسيا,'
+'بريطانيا:لندن,أيرلندا:دبلن,فرنسا:باريس,ألمانيا:برلين,إيطاليا:روما,إسبانيا:مدريد,البرتغال:لشبونة,هولندا:أمستردام,بلجيكا:بروكسل,لوكسمبورغ:لوكسمبورغ,سويسرا:برن,النمسا:فيينا,الدنمارك:كوبنهاغن,النرويج:أوسلو,السويد:ستوكهولم,فنلندا:هلسنكي,آيسلندا:ريكيافيك,بولندا:وارسو,التشيك:براغ,سلوفاكيا:براتيسلافا,المجر:بودابست,رومانيا:بوخارست,بلغاريا:صوفيا,اليونان:أثينا,ألبانيا:تيرانا,مقدونيا الشمالية:سكوبيه,صربيا:بلغراد,الجبل الأسود:بودغوريتسا,البوسنة والهرسك:سراييفو,كرواتيا:زغرب,سلوفينيا:ليوبليانا,مالطا:فاليتا,أندورا:أندورا لا فيلا,موناكو:موناكو,سان مارينو:سان مارينو,الفاتيكان:الفاتيكان,ليختنشتاين:فادوتس,إستونيا:تالين,لاتفيا:ريغا,ليتوانيا:فيلنيوس,بيلاروسيا:مينسك,أوكرانيا:كييف,مولدوفا:كيشيناو,روسيا:موسكو,'
+'نيجيريا:أبوجا,إثيوبيا:أديس أبابا,كينيا:نيروبي,تنزانيا:دودوما,أوغندا:كمبالا,رواندا:كيغالي,بوروندي:غيتيغا,جنوب السودان:جوبا,إريتريا:أسمرة,تشاد:نجامينا,النيجر:نيامي,مالي:باماكو,السنغال:داكار,غامبيا:بانجول,غينيا بيساو:بيساو,غينيا:كوناكري,سيراليون:فريتاون,ليبيريا:مونروفيا,ساحل العاج:ياموسوكرو,غانا:أكرا,توغو:لومي,بنين:بورتو نوفو,بوركينا فاسو:واغادوغو,الرأس الأخضر:برايا,الكاميرون:ياوندي,أفريقيا الوسطى:بانغي,غينيا الاستوائية:مالابو,الغابون:ليبرفيل,الكونغو:برازافيل,الكونغو الديمقراطية:كينشاسا,ساو تومي وبرينسيب:ساو تومي,أنغولا:لواندا,زامبيا:لوساكا,زيمبابوي:هراري,مالاوي:ليلونغوي,موزمبيق:مابوتو,بوتسوانا:غابورون,ناميبيا:ويندهوك,جنوب أفريقيا:بريتوريا,ليسوتو:ماسيرو,إسواتيني:مبابان,مدغشقر:أنتاناناريفو,موريشيوس:بورت لويس,سيشل:فيكتوريا,'
+'أمريكا:واشنطن,كندا:أوتاوا,المكسيك:مكسيكو سيتي,غواتيمالا:غواتيمالا,بليز:بلموبان,السلفادور:سان سلفادور,هندوراس:تيغوسيغالبا,نيكاراغوا:ماناغوا,كوستاريكا:سان خوسيه,بنما:بنما,كوبا:هافانا,جامايكا:كينغستون,هايتي:بورت أو برانس,الدومينيكان:سانتو دومينغو,الباهاما:ناساو,باربادوس:بريدج تاون,ترينيداد وتوباغو:بورت أوف سبين,غرينادا:سانت جورجز,سانت لوسيا:كاستريس,سانت فنسنت:كينغستاون,أنتيغوا وبربودا:سانت جونز,دومينيكا:روسو,سانت كيتس ونيفيس:باستير,'
+'البرازيل:برازيليا,الأرجنتين:بوينس آيرس,تشيلي:سانتياغو,بيرو:ليما,كولومبيا:بوغوتا,فنزويلا:كاراكاس,الإكوادور:كيتو,بوليفيا:سوكري,باراغواي:أسونسيون,أوروغواي:مونتيفيديو,غيانا:جورج تاون,سورينام:باراماريبو,'
+'أستراليا:كانبرا,نيوزيلندا:ويلينغتون,فيجي:سوفا,بابوا غينيا الجديدة:بورت مورسبي,ساموا:آبيا,تونغا:نوكوألوفا,فانواتو:بورت فيلا,جزر سليمان:هونيارا,كيريباتي:تاراوا,توفالو:فونافوتي,ناورو:يارين,بالاو:نغيرولمود,جزر مارشال:ماجورو,ميكرونيزيا:باليكير').split(',').map(function(s){return s.split(':');});

var cv=$('c'), g=cv.getContext('2d');
var S=load('game',{money:0,city:'القاهرة',country:'مصر',eg:0});
var me={x:130,y:130}, inCar=false, move={x:0,y:0}, target=null, left=0, people=[], cars=[], mode='egypt', running=false, last=0;
var BLOCK=260, ROAD=70, SIZE=BLOCK*12;
var STREETS=['شارع النيل','شارع التحرير','شارع الجمهورية','شارع الحرية','شارع السلام','شارع النصر','شارع الجلاء','شارع المحطة','شارع البحر','شارع الورد','شارع الأمل','شارع النور'];

function resize(){ cv.width=innerWidth; cv.height=innerHeight; }
onresize=resize; resize();
function rnd(n){ return Math.random()*n; }
function roadPoint(){ return {x:Math.floor(rnd(12))*BLOCK+35, y:rnd(SIZE)}; }
function buildCity(){
  me={x:35,y:130}; ang=Math.PI; target=null; people=[]; cars=[];
  for(var i=0;i<70;i++){ var p=roadPoint(); p.v=20+rnd(30); p.n=i; p.phone=i%2===0; people.push(p); }
  for(var j=0;j<25;j++){ var q=roadPoint(); q.v=90+rnd(80); q.hue=(j*67)%360; cars.push(q); }
}
function startGame(){ buildCity(); show('game'); resize(); if(!running){ running=true; requestAnimationFrame(loop); } }
function toggleCar(){ inCar=!inCar; $('act').textContent=inCar?'🚶':'🚗'; }
function mission(){ var p=roadPoint(); target={x:p.x,y:p.y,type:'delivery'}; left=0; }
function race(){ var p=roadPoint(); target={x:p.x,y:p.y,type:'race'}; left=(Math.abs(p.x-me.x)+Math.abs(p.y-me.y))/150+10; if(!inCar) toggleCar(); }

function openMap(m){
  mode=m; $('ttl').textContent=m==='egypt'?'🛣️ سافر بالعربية':'✈️ مطار Nero';
  if(m==='egypt' && S.country!=='مصر'){ alert('ارجع مصر بالطيارة الأول'); return; }
  var list=m==='egypt'?EG.map(function(e){return e[0];}):WORLD.map(function(w){return w[0]+' - '+w[1];});
  $('dest').innerHTML='';
  list.forEach(function(t,i){ var o=document.createElement('option'); o.value=i; o.textContent=t; $('dest').appendChild(o); });
  show('travel');
}
function go(){
  var i=+$('dest').value;
  if(mode==='egypt'){ S.city=EG[i][0]; S.eg=i; S.country='مصر'; }
  else { S.country=WORLD[i][0]; S.city=WORLD[i][1]; if(S.country==='مصر') S.eg=0; }
  save('game',S); buildCity(); show('game');
}

// حساب مواقيت الصلاة من غير نت (طريقة الهيئة المصرية) حسب محافظة مصرية
function times(date, lat, lon){
  var r=Math.PI/180;
  var d=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate(),12)/86400000+2440587.5-2451545;
  var gm=(357.529+0.98560028*d)%360, q=(280.459+0.98564736*d)%360;
  var L=q+1.915*Math.sin(gm*r)+0.020*Math.sin(2*gm*r), e=23.439-0.00000036*d;
  var ra=Math.atan2(Math.cos(e*r)*Math.sin(L*r),Math.cos(L*r))/r/15;
  var dec=Math.asin(Math.sin(e*r)*Math.sin(L*r))/r;
  var eqt=((q/15-ra)%24+36)%24-12;
  var noon=12-lon/15-eqt-date.getTimezoneOffset()/60;
  function ang(a){ return Math.acos((Math.sin(a*r)-Math.sin(lat*r)*Math.sin(dec*r))/(Math.cos(lat*r)*Math.cos(dec*r)))/r/15; }
  var asr=Math.atan(1/(1+Math.tan(Math.abs(lat-dec)*r)))/r;
  return {'الفجر':noon-ang(-19.5),'الظهر':noon,'العصر':noon+ang(asr),'المغرب':noon+ang(-0.833),'العشاء':noon+ang(-17.5)};
}
var prayed=load('prayed','');
function checkPray(){
  if(!$('game').classList.contains('on') && !$('travel').classList.contains('on')) return;
  // المواقيت بتوقيت القاهرة
  var now=new Date(), h=now.getHours()+now.getMinutes()/60;
  var home=EG[0], t=times(now,home[1],home[2]);
  for(var n in t){
    var key=now.toDateString()+n;
    if(h>=t[n] && h<t[n]+0.25 && prayed!==key){ prayed=key; save('prayed',key); $('pname').textContent='حان وقت صلاة '+n; move={x:0,y:0}; show('pray'); return; }
  }
}
setInterval(checkPray,5000);
function prayNow(){ $('pname').textContent='(تجربة)'; move={x:0,y:0}; show('pray'); }
function donePray(){ show('game'); }

// ===== كاميرا من ورا اللاعب =====
var ang=Math.PI, W=0, H=0, F=0, HOR=0, cam={x:0,y:0}, CAMH=95, NEAR=12;
function toCam(x,y,z){ var dx=x-cam.x, dy=y-cam.y, s=Math.sin(ang), c=Math.cos(ang); return [dx*c+dy*s, z, dx*s-dy*c]; }
function proj(p){ return [W/2+p[0]*F/p[2], HOR+(CAMH-p[1])*F/p[2]]; }
function poly(pts,color){
  var v=pts.map(function(p){return toCam(p[0],p[1],p[2]);}), out=[];
  for(var i=0;i<v.length;i++){
    var a=v[i], b=v[(i+1)%v.length];
    if(a[2]>=NEAR) out.push(a);
    if((a[2]>=NEAR)!==(b[2]>=NEAR)){ var t=(NEAR-a[2])/(b[2]-a[2]); out.push([a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, NEAR]); }
  }
  if(out.length<3) return;
  g.fillStyle=color; g.beginPath();
  out.forEach(function(p,i){ var q=proj(p); if(i) g.lineTo(q[0],q[1]); else g.moveTo(q[0],q[1]); });
  g.closePath(); g.fill();
}
function flat(x,y,w,d,c){ poly([[x,y,0],[x+w,y,0],[x+w,y+d,0],[x,y+d,0]],c); }
var SHOPS=['سوبر ماركت النور','صيدلية الشفاء','كشري البلد','فرن العيش','قهوة المحطة','موبايلات Joo','حلواني السعادة','مكتبة الأمل'];
var SHIRTS=['#e63946','#1d8a99','#2a9d8f','#f4a261','#6a4c93','#eeeeee','#222831','#3a86ff'];
var SKINS=['#d79a6a','#b87a4b','#e8b48a','#8d5a36'];
function dot(c,x,y,rad){ g.fillStyle=c; g.beginPath(); g.arc(x,y,rad,0,7); g.fill(); }
function limb(c,x1,y1,x2,y2,wd){ g.strokeStyle=c; g.lineWidth=wd; g.lineCap='round'; g.beginPath(); g.moveTo(x1,y1); g.lineTo(x2,y2); g.stroke(); }
function figure(x,y,k,o){
  var st=o.step||0;
  g.save(); g.translate(x,y); g.scale(k,k);
  g.fillStyle='#0005'; g.beginPath(); g.ellipse(0,0,28,7,0,0,7); g.fill();
  limb(o.pants,-8,-46,-10-st*0.3,-6-Math.max(0,st),13); limb(o.pants,8,-46,10+st*0.3,-6-Math.max(0,-st),13);
  dot('#111',-10-st*0.3,-4-Math.max(0,st),7); dot('#111',10+st*0.3,-4-Math.max(0,-st),7);
  g.fillStyle=o.shirt; g.beginPath(); g.moveTo(-21,-88); g.quadraticCurveTo(0,-97,21,-88); g.lineTo(14,-43); g.lineTo(-14,-43); g.fill();
  limb(o.shirt,-20,-84,-27,-66,10); limb(o.skin,-27,-66,-27-st*0.4,-47,8);
  limb(o.shirt,20,-84,27,-66,10); limb(o.skin,27,-66,o.phone?15:27+st*0.4,o.phone?-86:-47,8);
  if(o.phone){ g.fillStyle='#111'; g.fillRect(9,-102,9,18); }
  limb(o.skin,0,-95,0,-89,10); dot(o.skin,0,-108,15); dot(o.hair,0,-112,15);
  g.restore();
}
function person(p){
  var c=toCam(p.x,p.y,0); if(c[2]<110) return;
  var q=proj(c);
  figure(q[0],q[1],F/c[2]*0.375,{shirt:SHIRTS[p.n%8],pants:p.n%2?'#23305c':'#3b3b3b',skin:SKINS[p.n%4],hair:p.n%3?'#1c120c':'#4a2e1a',step:Math.sin(Date.now()/130+p.n)*9,phone:p.phone});
}
function ball(c,x,y,z,rad){ var p=toCam(x,y,z); if(p[2]<110) return; var q=proj(p); dot(c,q[0],q[1],Math.min(200,rad*F/p[2])); }
function tree(x,y){ box(x-3,y-3,6,6,0,30,25,false); ball('#2d6a4f',x,y,40,17); ball('#40916c',x-7,y,50,12); ball('#52b788',x+7,y,47,11); }
function lamp(x,y){ box(x-2,y-2,4,4,0,70,220,false); ball('#fff3b0',x,y,74,6); }
function carModel(c){
  var x=c.x+4, y=c.y;
  if(toCam(x+15,y+30,0)[2]<90) return;
  box(x-2,y+7,34,12,0,12,0,false,'#151515'); box(x-2,y+43,34,12,0,12,0,false,'#151515');
  box(x,y,30,62,8,22,c.hue,false);
  box(x+3,y+14,24,30,22,35,0,false,'#9bd7ff');
}
function shopFront(pt,name,hue,dist){
  poly([pt(0.06,0),pt(0.68,0),pt(0.68,32),pt(0.06,32)],'#26435c');
  poly([pt(0.09,4),pt(0.36,4),pt(0.36,28),pt(0.09,28)],'#8ecae6');
  poly([pt(0.39,4),pt(0.65,4),pt(0.65,28),pt(0.39,28)],'#bde0fe');
  poly([pt(0.74,0),pt(0.9,0),pt(0.9,34),pt(0.74,34)],'#5a3825');
  for(var i=0;i<8;i++) poly([pt(i/8,34),pt((i+1)/8,34),pt((i+1)/8,40),pt(i/8,40)],i%2?'#fff':'hsl('+((hue+180)%360)+',70%,50%)');
  poly([pt(0.05,40),pt(0.95,40),pt(0.95,56),pt(0.05,56)],'#14213d');
  var m=pt(0.5,48), c=toCam(m[0],m[1],m[2]);
  if(dist<420 && c[2]>110){ var q=proj(c); g.font='bold '+Math.min(22,11*F/c[2])+'px sans-serif'; g.textAlign='center'; g.fillStyle='#ffd23f'; g.fillText(name,q[0],q[1]+4); }
}
function box(x,y,w,d,z0,z1,hue,windows,solid,shop){
  var x2=x+w, y2=y+d;
  function face(ax,ay,bx,by,light){
    poly([[ax,ay,z0],[bx,by,z0],[bx,by,z1],[ax,ay,z1]],solid||'hsl('+hue+',32%,'+light+'%)');
    if(!windows) return;
    function pt(t,z){ return [ax+(bx-ax)*t, ay+(by-ay)*t, z]; }
    for(var z=z0+66;z<z1-22;z+=34) for(var t=0.1;t<0.85;t+=0.23){
      poly([pt(t-0.01,z-2),pt(t+0.15,z-2),pt(t+0.15,z+21),pt(t-0.01,z+21)],'#f1ead8');
      poly([pt(t,z),pt(t+0.14,z),pt(t+0.14,z+19),pt(t,z+19)],(t*100+z)%3<1?'#ffe9a0':'#5b83a6');
      poly([pt(t-0.02,z-5),pt(t+0.16,z-5),pt(t+0.16,z-2),pt(t-0.02,z-2)],'#6c6a66');
    }
    poly([pt(0,z1-8),pt(1,z1-8),pt(1,z1),pt(0,z1)],'#e8e0cc');
    if(shop) shopFront(pt,shop,hue,Math.hypot((ax+bx)/2-cam.x,(ay+by)/2-cam.y));
  }
  if(cam.y<y) face(x,y,x2,y,52);
  if(cam.y>y2) face(x2,y2,x,y2,46);
  if(cam.x<x) face(x,y2,x,y,40);
  if(cam.x>x2) face(x2,y,x2,y2,60);
  if(CAMH>z1) poly([[x,y,z1],[x2,y,z1],[x2,y2,z1],[x,y2,z1]],'hsl('+hue+',40%,68%)');
}
function sprite(icon,x,y,size,z){
  var p=toCam(x,y,z||0); if(p[2]<110) return;
  var q=proj(p), s=Math.min(300,size*F/p[2]); if(s<4) return;
  g.font=s+'px sans-serif'; g.textAlign='center'; g.fillStyle='#fff'; g.fillText(icon,q[0],q[1]);
}
function blocked(x,y){
  var i=Math.floor((x-ROAD)/BLOCK), j=Math.floor((y-ROAD)/BLOCK);
  if(i<0||j<0||i>11||j>11) return false;
  var lx=x-i*BLOCK-ROAD, ly=y-j*BLOCK-ROAD;
  return lx>8 && lx<172 && ly>8 && ly<172;
}
function drawPlayer(){
  var cx=W/2, y=proj(toCam(me.x,me.y,0))[1], k=F/400;
  g.save(); g.translate(cx,y); g.scale(k,k);
  function r(c,x,y,w,h){ g.fillStyle=c; g.fillRect(x,y,w,h); }
  if(inCar){ r('#111',-62,-24,24,26); r('#111',38,-24,24,26); r('#e63946',-65,-62,130,46); r('#b52a36',-44,-95,88,36); r('#9bd7ff',-36,-88,72,24); r('#ffd23f',-58,-50,22,12); r('#ffd23f',36,-50,22,12); }
  g.restore();
  if(!inCar) figure(cx,y,k,{shirt:'#ffd23f',pants:'#23305c',skin:'#d79a6a',hue:0,hair:'#2a1a10',step:move.y?Math.sin(Date.now()/90)*11:0});
  return;
}
function loop(ts){
  requestAnimationFrame(loop);
  var dt=Math.max(0,Math.min((ts-last)/1000,0.05)); last=ts;
  if(!$('game').classList.contains('on')) return;
  var sp=inCar?260:100;
  ang+=move.x*2.2*dt;
  var go_=-move.y*sp*dt, nx=Math.max(0,Math.min(SIZE,me.x+Math.sin(ang)*go_)), ny=Math.max(0,Math.min(SIZE,me.y-Math.cos(ang)*go_));
  if(!blocked(nx,me.y)) me.x=nx;
  if(!blocked(me.x,ny)) me.y=ny;
  people.concat(cars).forEach(function(p){ p.y=(p.y+p.v*dt)%SIZE; });
  W=cv.width; H=cv.height; F=Math.min(W,H)*0.95; HOR=H*0.4;
  var back=0; while(back<150 && !blocked(me.x-Math.sin(ang)*(back+10), me.y+Math.cos(ang)*(back+10))) back+=10;
  back=Math.max(60,back); CAMH=95*back/150; cam.x=me.x-Math.sin(ang)*back; cam.y=me.y+Math.cos(ang)*back;
  var sky=g.createLinearGradient(0,0,0,HOR); sky.addColorStop(0,'#3a7bd5'); sky.addColorStop(1,'#ffd9a0');
  g.fillStyle=sky; g.fillRect(0,0,W,HOR); g.fillStyle='#4b4f5c'; g.fillRect(0,HOR,W,H-HOR);
  for(var a=0;a<12;a++) for(var b=0;b<12;b++){ if(Math.hypot(a*BLOCK+35-cam.x,b*BLOCK+35-cam.y)<600) for(var z=8;z<65;z+=14) flat(a*BLOCK+z,b*BLOCK+72,7,24,'#ddd'); }
  var list=[];
  function add(x,y,draw){ var d=toCam(x,y,0)[2]; if(d>-200 && d<1400) list.push({d:Math.hypot(x-cam.x,y-cam.y),draw:draw}); }
  for(var i=0;i<12;i++) for(var j=0;j<12;j++){
    var x=i*BLOCK+ROAD, y=j*BLOCK+ROAD, w=BLOCK-ROAD;
    if(Math.hypot(x+95-cam.x,y+95-cam.y)>1400) continue;
    flat(x,y,w,w,'#b9b4a8'); flat(x+14,y+14,w-28,w-28,'#8f8a80');
    (function(i,j,x,y){
      var h=130+((i*37+j*61)%5)*35, hue=(i*47+j*83+S.city.length*31)%360;
      var near=Math.hypot(Math.max(x+20-cam.x,0,cam.x-x-160), Math.max(y+20-cam.y,0,cam.y-y-160));
      if(toCam(x+90,y+90,0)[2]>-200) list.push({d:near,draw:function(){
        var mosque=(i*3+j)%7===3;
        box(x+20,y+20,140,140,0,h,mosque?42:hue,near<650,null,mosque?'مسجد':SHOPS[(i*5+j*3)%8]);
        if(mosque){ box(x+135,y+135,20,20,h,h+90,42,false); ball('#2a9d8f',x+145,y+145,h+98,12); ball('#2a9d8f',x+90,y+90,h+12,40); }
      }});
      add(x+9,y+95,function(){ tree(x+9,y+95); });
      add(x+181,y+95,function(){ tree(x+181,y+95); });
      add(x+95,y+9,function(){ lamp(x+95,y+9); });
      add(x-8,y-8,function(){ if(Math.hypot(x-cam.x,y-cam.y)<500) sprite(STREETS[j],x-8,y-8,14,60); });
    })(i,j,x,y);
  }
  for(var l=0;l<SIZE;l+=60) for(var k=0;k<12;k++){ if(Math.hypot(k*BLOCK+35-cam.x,l-cam.y)<600) flat(k*BLOCK+33,l,4,28,'#eee'); }
  people.forEach(function(p){ add(p.x,p.y,function(){ person(p); }); });
  cars.forEach(function(c){ add(c.x+20,c.y,function(){ carModel(c); }); });
  if(target) add(target.x,target.y,function(){ sprite(target.type==='race'?'🏁':'📦',target.x,target.y,60,10); });
  list.push({d:back,draw:drawPlayer});
  list.sort(function(a,b){return b.d-a.d;}).forEach(function(o){o.draw();});
  if(target){
    var dist=Math.hypot(target.x-me.x,target.y-me.y), rel=Math.atan2(target.x-me.x,me.y-target.y)-ang;
    g.save(); g.translate(W/2,H*0.25); g.rotate(rel); g.fillStyle='#ffd23f'; g.beginPath(); g.moveTo(0,-30); g.lineTo(18,14); g.lineTo(-18,14); g.fill(); g.restore();
    if(dist<45){ S.money+=target.type==='race'?200:100; save('game',S); target=null; }
    else if(target.type==='race'){ left-=dt; if(left<=0) target=null; }
  }
  $('hud').textContent='👤 '+current+' | 💰 '+S.money+' | 📍 '+S.country+' - '+S.city+(target&&target.type==='race'?' | ⏱️ '+Math.ceil(left):'');
}

var pad=$('pad');
function steer(e){
  var b=pad.getBoundingClientRect(), x=(e.clientX-b.left-70)/50, y=(e.clientY-b.top-70)/50, l=Math.max(1,Math.hypot(x,y));
  move={x:x/l,y:y/l};
}
pad.onpointerdown=function(e){ pad.setPointerCapture(e.pointerId); steer(e); };
pad.onpointermove=function(e){ if(e.buttons) steer(e); };
pad.onpointerup=pad.onpointercancel=function(){ move={x:0,y:0}; };
</script>
</body>
</html>
`;

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#10132b' }}>
      <StatusBar hidden />
      <WebView originWhitelist={['*']} source={{ html, baseUrl: 'https://nero.local' }} javaScriptEnabled domStorageEnabled />
    </SafeAreaView>
  );
}
