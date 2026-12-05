import matsuratSughra from './data/al-matsurat-sughra.json';
import matsuratKubra from './data/al-matsurat-kubra.json';
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const todayKey = () => { const d=new Date(); return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); };
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const adhkar = [
 {title:'Sayyidul Istighfar',count:1,ar:'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',latin:'Allahumma anta Rabbi la ilaha illa Anta, khalaqtani wa ana abduka ... faghfir li fa innahu la yaghfirudz-dzunuba illa Anta.',meaning:'Ya Allah, Engkau Tuhanku, tidak ada Tuhan selain Engkau. Engkau menciptakanku dan aku adalah hamba-Mu. Aku mengakui nikmat-Mu dan dosaku, maka ampunilah aku.',source:'Sahih al-Bukhari 6306 · pagi dan petang'},
 {title:'Perlindungan dengan nama Allah',count:3,ar:'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',latin:'Bismillahil-ladzi la yadurru ma’asmihi syai’un fil-ardhi wa la fis-sama’i wa Huwas-Sami’ul-‘Alim.',meaning:'Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun di bumi dan di langit yang dapat membahayakan. Dia Maha Mendengar lagi Maha Mengetahui.',source:'Sunan Abi Dawud 5088 · 3 kali pagi dan petang'},
 {title:'Ridha kepada Allah',count:3,ar:'رَضِيتُ بِاللَّهِ رَبًّا وَبِالْإِسْلَامِ دِينًا وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',latin:'Raditu billahi Rabban, wa bil-Islami dinan, wa bi Muhammadin shallallahu ‘alaihi wa sallama nabiyyan.',meaning:'Aku ridha Allah sebagai Tuhanku, Islam sebagai agamaku, dan Muhammad ﷺ sebagai nabiku.',source:'Sunan Abi Dawud 5072 · 3 kali pagi dan petang'},
 {title:'Tasbih',count:100,ar:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',latin:'Subhanallahi wa bihamdihi.',meaning:'Mahasuci Allah dan segala puji bagi-Nya.',source:'Sahih al-Bukhari 6405 · 100 kali'},
 {title:'Memohon kebaikan hari',count:1,ar:'اللَّهُمَّ إِنِّي أَسْأَلُكَ خَيْرَ هَذَا الْيَوْمِ فَتْحَهُ وَنَصْرَهُ وَنُورَهُ وَبَرَكَتَهُ وَهُدَاهُ',latin:'Allahumma inni as’aluka khaira hadzal-yaumi fathahu wa nasrahu wa nurahu wa barakatahu wa hudahu.',meaning:'Ya Allah, aku memohon kepada-Mu kebaikan hari ini: kemenangan, pertolongan, cahaya, keberkahan, dan petunjuknya.',source:'Doa umum bermakna baik · bukan kutipan lafaz hadis tertentu'}
 ,
 {title:'Memohon perlindungan dari keburukan makhluk',count:1,ar:'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',latin:'A’udzu bi kalimatillahit-tammati min syarri ma khalaq.',meaning:'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari kejahatan makhluk yang Dia ciptakan.',source:'Sahih Muslim 2708 · dibaca ketika singgah di suatu tempat'},
 {title:'Memohon ampunan dan keselamatan',count:1,ar:'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي',latin:'Allahumma inni as’alukal-‘afwa wal-‘afiyata fid-dunya wal-akhirah. Allahumma inni as’alukal-‘afwa wal-‘afiyata fi dini wa dunyaya wa ahli wa mali.',meaning:'Ya Allah, aku memohon ampunan dan keselamatan di dunia dan akhirat, dalam agama, kehidupan, keluarga, dan hartaku.',source:'Sunan Abi Dawud 5074 · doa pagi dan petang'},
 {title:'Memperbarui tauhid',count:100,ar:'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',latin:'La ilaha illallahu wahdahu la syarika lah, lahul-mulku wa lahul-hamdu wa Huwa ‘ala kulli syai’in qadir.',meaning:'Tidak ada Tuhan selain Allah semata, tidak ada sekutu bagi-Nya. Milik-Nya kerajaan dan segala puji, dan Dia Mahakuasa atas segala sesuatu.',source:'Sahih al-Bukhari 3293 · 100 kali dalam sehari'},
 {title:'Dzikir dengan seluruh makhluk',count:3,ar:'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',latin:'Subhanallahi wa bihamdihi, ‘adada khalqihi, wa rida nafsihi, wa zinata ‘arsyihi, wa midada kalimatih.',meaning:'Mahasuci Allah dan segala puji bagi-Nya sebanyak jumlah makhluk-Nya, sesuai keridaan-Nya, seberat Arasy-Nya, dan sebanyak tinta kalimat-Nya.',source:'Sahih Muslim 2726 · 3 kali pada pagi hari'},
 {title:'Memulai pagi dengan nama Allah',count:1,ar:'اللَّهُمَّ بِكَ أَصْبَحْنَا وَبِكَ أَمْسَيْنَا وَبِكَ نَحْيَا وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ',latin:'Allahumma bika asbahna wa bika amsayna, wa bika nahya wa bika namutu wa ilaikan-nusyur.',meaning:'Ya Allah, dengan pertolongan-Mu kami memasuki pagi dan petang, dengan-Mu kami hidup dan mati, dan kepada-Mu kami dibangkitkan.',source:'Sunan Abi Dawud 5068 · lafaz pagi'}
 
];
const adhkarState = {index:0,count:0};
const matsuratState = {version:'sughra',period:'morning',index:0,counts:read('quran-matsurat-progress',{})};
const matsuratTodayKey = () => todayKey()+'-'+matsuratState.version+'-'+matsuratState.period+'-';
function matsuratView(){
 const dataset=matsuratState.version==='kubra'?matsuratKubra:matsuratSughra;
 const section=dataset.sections.find(x=>x.time===matsuratState.period)||dataset.sections[0];
 const items=section.items||[];matsuratState.index=Math.max(0,Math.min(matsuratState.index,items.length-1));
 const key=matsuratTodayKey(),done=items.filter((item,i)=>(Number(matsuratState.counts[key+i])||0)>=Number(item.repeat||1)).length;
 const item=items[matsuratState.index],target=Math.max(1,Number(item.repeat)||1),count=Math.min(target,Number(matsuratState.counts[key+matsuratState.index])||0),complete=count>=target;
 const reference=item.reference||'Takhrij hadis tidak dicantumkan pada dataset sumber.';
 return '<section class="panel tool ibadah-feature-panel matsurat-panel"><label>DZIKIR PAGI & PETANG</label><h2>Al-Ma’tsurat</h2><p>Pilih susunan bacaan dan waktu dzikir yang ingin diamalkan.</p><div class="matsurat-version"><button data-matsurat-version="kubra" class="'+(matsuratState.version==='kubra'?'active':'')+'">Al-Ma’tsurat Kubra</button><button data-matsurat-version="sughra" class="'+(matsuratState.version==='sughra'?'active':'')+'">Al-Ma’tsurat Sughra</button></div><div class="matsurat-period"><button data-matsurat-period="morning" class="'+(matsuratState.period==='morning'?'active':'')+'">Pagi</button><button data-matsurat-period="evening" class="'+(matsuratState.period==='evening'?'active':'')+'">Petang</button></div><div class="matsurat-progress"><div><b id="matsurat-progress-count">'+done+' / '+items.length+'</b><small>Bacaan selesai</small></div><div class="matsurat-progress-track"><span id="matsurat-progress-bar" style="width:'+Math.round(done/items.length*100)+'%"></span></div></div><article class="matsurat-card '+(complete?'is-complete':'')+'"><div class="matsurat-card-head"><button data-matsurat-move="-1">‹</button><span>'+String(matsuratState.index+1).padStart(2,'0')+' / '+items.length+'</span><button data-matsurat-move="1">›</button></div><h3>'+esc(item.title)+'</h3><div class="matsurat-arabic" lang="ar" dir="rtl">'+esc(item.arabic)+'</div><p class="matsurat-latin">'+esc(item.latin)+'</p><p class="matsurat-translation">'+esc(item.translation_id)+'</p><small class="matsurat-reference">'+esc(reference)+'</small><div class="matsurat-card-foot"><span>Hitungan <b id="matsurat-count">'+count+'</b> / '+target+'</span><button class="gold-button" data-matsurat-count '+(complete?'disabled':'')+'>'+(complete?'Selesai ✓':'Hitung')+'</button></div></article><button class="reset" data-feature-action="matsurat-reset">Atur ulang hitungan</button><p class="feature-note">Tanpa audio. Dataset sumber tidak menyertakan takhrij hadis per bacaan; rujukan hadis belum diverifikasi secara independen.</p></section>';
}

let adhkarTouchStart=null;
if(typeof document!=='undefined'){
 document.addEventListener('touchstart',event=>{if(!event.target.closest('#tool .adhkar-card')||!event.touches?.length)return;adhkarTouchStart={x:event.touches[0].clientX,y:event.touches[0].clientY};},{passive:true});
 document.addEventListener('touchend',event=>{if(!adhkarTouchStart||!event.changedTouches?.length)return;const start=adhkarTouchStart;adhkarTouchStart=null;const end=event.changedTouches[0],dx=end.clientX-start.x,dy=end.clientY-start.y;if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.25||!event.target.closest('#tool .adhkar-card'))return;adhkarState.index=(adhkarState.index+(dx<0?1:-1)+adhkar.length)%adhkar.length;adhkarState.count=0;const box=document.querySelector('#tool');if(box)box.innerHTML=adhkarView();},{passive:true});
}
function adhkarView(){
 const item=adhkar[adhkarState.index]; const done=adhkarState.count>=item.count;
 return '<section class="panel tool ibadah-feature-panel"><label>DZIKIR PAGI & PETANG</label><h2>Dzikir pilihan bersumber</h2><p>Bacaan dzikir dengan rujukan yang dicantumkan pada setiap bacaan.</p><div class="adhkar-nav"><button data-feature-action="adhkar-prev">‹ Sebelumnya</button><span>'+ (adhkarState.index+1)+' / '+adhkar.length+'</span><button data-feature-action="adhkar-next">Berikutnya ›</button></div><article class="adhkar-card"><small>('+item.count+' kali) · '+esc(item.title)+'</small><div class="arabic adhkar-arabic">'+item.ar+'</div><p class="adhkar-latin">'+esc(item.latin)+'</p><p>'+esc(item.meaning)+'</p><small class="feature-source">'+esc(item.source)+'</small><div class="adhkar-counter"><strong id="adhkar-count">'+adhkarState.count+'</strong><span>/ '+item.count+'</span></div><button class="gold-button" data-feature-action="adhkar-tap">'+(done?'Selesai ✓':'Ketuk untuk berdzikir')+'</button><button class="reset" data-feature-action="adhkar-reset">Ulangi hitungan</button></article><p class="feature-note">Audio murottal per bacaan belum diaktifkan. Teks dan rujukan ditampilkan agar bacaan dapat diperiksa.</p></section>';
}
function trackerView(){
 const legacy=read('quran-mutabaah',{}),key=todayKey(),old=legacy[key]||{};
 const saved=read('quran-tracker-v2',null)||{};
 const goal={targetDays:60,totalVerses:6236,currentVerse:0,currentJuz:1,currentPage:1,dailyTarget:104,streakDays:7,...(saved.goal||{})};
 const initialItems={fajr:true,dhuhr:true,asr:false,maghrib:false,isha:false,tahajud:true,dhuha:false,dzikir_morning:true,dzikir_evening:false,sadaqah:false,fasting_sunnah:false};if(Array.isArray(old.prayers))Object.entries({fajr:'Subuh',dhuhr:'Zuhur',asr:'Ashar',maghrib:'Magrib',isha:'Isya'}).forEach(([id,label])=>initialItems[id]=old.prayers.includes(label));if(Array.isArray(old.sunnah))Object.entries({dhuha:'Dhuha',tahajud:'Tahajud'}).forEach(([id,label])=>initialItems[id]=old.sunnah.includes(label));
 const day={items:initialItems,readPages:[],...(saved.days?.[key]||{})};
 const prayerItems=[{id:'fajr',label:'Subuh'},{id:'dhuhr',label:'Zuhur'},{id:'asr',label:'Asar'},{id:'maghrib',label:'Magrib'},{id:'isha',label:'Isya'}];
 const habitItems=[{id:'tahajud',category:'prayer',label:'Salat Tahajud'},{id:'dhuha',category:'prayer',label:'Salat Dhuha'},{id:'dzikir_morning',category:'dzikir',label:'Dzikir Pagi (Al-Ma’tsurat)'},{id:'dzikir_evening',category:'dzikir',label:'Dzikir Petang (Al-Ma’tsurat)'},{id:'sadaqah',category:'charity',label:'Sedekah Harian'},{id:'fasting_sunnah',category:'fasting',label:'Puasa Sunnah'}];
 const legacyPrayer={fajr:'Subuh',dhuhr:'Zuhur',asr:'Ashar',maghrib:'Magrib',isha:'Isya'},legacySunnah={dhuha:'Dhuha',tahajud:'Tahajud'};
 const itemDone=id=>day.items[id]!==undefined?!!day.items[id]:id in legacyPrayer?(old.prayers||[]).includes(legacyPrayer[id]):id in legacySunnah?(old.sunnah||[]).includes(legacySunnah[id]):false;
 const prayers=prayerItems.map(x=>'<label class="tracker-check"><input type="checkbox" data-tracker-item="'+x.id+'" '+(itemDone(x.id)?'checked':'')+'><span>'+x.label+'</span></label>').join('');
 const habits=habitItems.map(x=>'<label class="tracker-check tracker-habit tracker-'+x.category+'"><input type="checkbox" data-tracker-item="'+x.id+'" '+(itemDone(x.id)?'checked':'')+'><span>'+x.label+(x.id==='dzikir_morning'||x.id==='dzikir_evening'?'<small class="tracker-link-note">Terhubung dengan Al-Ma’tsurat Sughra</small>':'')+'</span></label>').join('');
 const percent=Math.min(100,Math.round(goal.currentVerse/goal.totalVerses*100)),hijri=new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date());
 let streak=0;const cursor=new Date();if(!(legacy[key]?.pages>0))cursor.setDate(cursor.getDate()-1);while(true){const k=cursor.getFullYear()+'-'+String(cursor.getMonth()+1).padStart(2,'0')+'-'+String(cursor.getDate()).padStart(2,'0');if((legacy[k]?.pages||0)>0){streak++;cursor.setDate(cursor.getDate()-1);}else break;}
 const pages=Array.isArray(day.readPages)?new Set(day.readPages).size:0,targetPages=Math.max(1,Math.ceil(goal.dailyTarget/7)),dailyPct=Math.min(100,Math.round(pages/targetPages*100));
 return '<section class="panel tool ibadah-feature-panel tracker-v2"><label>MUTABA’AH YAUMIYAH</label><h2>Tracker Ibadah</h2><p>Catat ibadah harian dan pantau perjalanan khatam Al-Qur’an.</p><div class="tracker-date-row"><span>'+esc(new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</span><b>'+esc(hijri)+' H</b></div><div class="tracker-khatam-card"><div class="tracker-khatam-top"><div><small>PROGRES KHATAM · TARGET '+goal.targetDays+' HARI</small><strong>'+percent+'%</strong></div><span>'+goal.currentVerse.toLocaleString('id-ID')+' / '+goal.totalVerses.toLocaleString('id-ID')+' ayat</span></div><div class="tracker-bar"><span style="width:'+percent+'%"></span></div><div class="tracker-khatam-stats"><span><b>Juz '+goal.currentJuz+'</b><small>Posisi juz terakhir</small></span><span><b>Halaman '+goal.currentPage+'</b><small>Posisi mushaf terakhir</small></span><span><b>'+Math.ceil((goal.totalVerses-goal.currentVerse)/goal.dailyTarget)+' hari</b><small>Estimasi tersisa*</small></span></div></div><div class="tracker-auto-position"><b>Posisi bacaan otomatis</b><span>'+goal.currentVerse.toLocaleString('id-ID')+' / '+goal.totalVerses.toLocaleString('id-ID')+' ayat</span><small>Diperbarui mengikuti ayat terakhir yang ditandai dibaca</small></div><div class="tracker-streak"><b>🔥 '+(streak||goal.streakDays)+' hari</b><small>Streak membaca Al-Qur’an</small></div><div class="tracker-daily-target"><div><b>Target tilawah harian</b><small>'+pages+' dari '+targetPages+' halaman</small></div><div class="tracker-bar"><span style="width:'+dailyPct+'%"></span></div><p class="tracker-auto-daily">Halaman berbeda yang ditandai dibaca hari ini: <b>'+pages+' halaman</b></p></div><h3>Salat wajib</h3><div class="tracker-checks">'+prayers+'</div><h3>Ibadah sunnah & kebiasaan</h3><div class="tracker-checks">'+habits+'</div><button class="gold-button" data-feature-action="tracker-save">Simpan mutaba’ah hari ini</button><button class="reset tracker-reset-goal" data-feature-action="tracker-reset-goal">Reset Target Khatam</button><p class="feature-note">*Estimasi berdasarkan target '+targetPages+' halaman per hari. Progres tersimpan di perangkat ini. Posisi khatam mengikuti bacaan terakhir yang ditandai.</p></section>';
}
function hijriView(){
 const now=new Date(),fmt=new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}),monthName=new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura',{month:'long',year:'numeric'}).format(now);
 const year=now.getFullYear(),month=now.getMonth(),first=new Date(year,month,1),offset=(first.getDay()+6)%7,days=new Date(year,month+1,0).getDate(),cells=Array.from({length:Math.ceil((offset+days)/7)*7},(_,i)=>{const n=i-offset+1;if(n<1||n>days)return '<span class="hijri-day empty"></span>';const d=new Date(year,month,n),h=Number(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric'}).format(d)),weekday=d.getDay(),fast=weekday===1||weekday===4||[13,14,15].includes(h);return '<span class="hijri-day '+(fast?'fast-day':'')+'"><b>'+n+'</b><small>'+h+'</small></span>';}).join('');
 const reminders=read('quran-hijri-reminders',{fast:false,events:false});
 return '<section class="panel tool ibadah-feature-panel"><label>KALENDER ISLAM</label><h2>Kalender Hijriah</h2><div class="hijri-today"><strong>'+esc(fmt.format(now))+'</strong><small>Tanggal Hijriah hari ini · '+esc(now.toLocaleDateString('id-ID',{dateStyle:'full'}))+'</small></div><div class="hijri-calendar"><h3>'+esc(now.toLocaleDateString('id-ID',{month:'long',year:'numeric'}))+'</h3><div class="hijri-week">'+['Sen','Sel','Rab','Kam','Jum','Sab','Min'].map(x=>'<b>'+x+'</b>').join('')+'</div><div class="hijri-days">'+cells+'</div><small class="feature-source">Angka kecil menunjukkan tanggal Hijriah (kalender Umm al-Qura perangkat).</small></div><div class="hijri-legend"><span>● Puasa Senin-Kamis</span><span>● Ayyamul Bidh (13–15)</span></div><div class="tracker-checks"><label class="tracker-check"><input type="checkbox" data-hijri-reminder="fast" '+(reminders.fast?'checked':'')+'> <span>Pengingat puasa sunnah H-1</span></label><label class="tracker-check"><input type="checkbox" data-hijri-reminder="events" '+(reminders.events?'checked':'')+'> <span>Pengingat hari besar Islam H-1</span></label></div><p class="feature-note">Kalender memakai perhitungan Umm al-Qura dari perangkat; tanggal dapat berbeda dengan keputusan rukyat/otoritas Indonesia. Di Android, pengingat H-1 memakai alarm perangkat dan dipulihkan setelah perangkat dinyalakan ulang.</p><small id="hijri-reminder-status" class="feature-source">Pengingat belum diperbarui pada perangkat ini.</small><button class="gold-button" data-feature-action="hijri-notify">Aktifkan & jadwalkan pengingat</button></section>';
}
async function scheduleHijriReminders(reminders){
 const plugin=window.Capacitor?.Plugins?.PrayerReminder;
 if(!plugin)throw new Error('Fitur pengingat Android belum tersedia pada build ini.');
 const enabled=!!(reminders.fast||reminders.events),events=[],seen=new Set(),now=new Date();
 const fmt=new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{day:'numeric',month:'numeric'});
 const hijriEvents={'1-1':'Tahun Baru Hijriah','1-10':'Hari Asyura','12-3':'Maulid Nabi','27-7':'Isra Mikraj','15-8':'Nisfu Syaban','17-9':'Nuzulul Quran','9-1':'Awal Ramadan','10-1':'Idulfitri','10-12':'Iduladha'};
 if(enabled){
  for(let offset=1;offset<=120;offset++){
   const date=new Date(now.getFullYear(),now.getMonth(),now.getDate()+offset);
   const parts=fmt.formatToParts(date),day=Number(parts.find(x=>x.type==='day')?.value),month=Number(parts.find(x=>x.type==='month')?.value);
   const weekday=date.getDay(),isAyyamulBidh=[13,14,15].includes(day),isMondayThursday=weekday===1||weekday===4;
   const holiday=hijriEvents[month+'-'+day];
   const isFast=reminders.fast&&(isAyyamulBidh||isMondayThursday);
   const isHoliday=reminders.events&&!!holiday;
   if(!isFast&&!isHoliday)continue;
   const key=date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0')+'-'+String(date.getDate()).padStart(2,'0');
   if(seen.has(key))continue;seen.add(key);
   const reminderAt=new Date(date.getFullYear(),date.getMonth(),date.getDate()-1,8,0,0,0);
   if(reminderAt.getTime()<=Date.now())continue;
   let message=isHoliday?'Besok '+holiday+'.':(isAyyamulBidh?'Besok puasa Ayyamul Bidh (tanggal 13–15 Hijriah).':'Besok puasa sunnah '+(weekday===1?'Senin':'Kamis')+'.');
   if(isFast&&isHoliday)message+=' Bertepatan dengan '+holiday+'.';
   events.push({id:'islamic-'+key,name:'Puasa sunnah',title:isHoliday?'Pengingat Hari Besar Islam':'Pengingat Puasa Sunnah',message,at:reminderAt.getTime(),sound:'silent',group:'islamic',enabled:true});
  }
 }
 const result=await plugin.schedule({events,groups:['islamic']});
 const status=document.getElementById('hijri-reminder-status');if(status)status.textContent=enabled?'Berhasil menjadwalkan '+events.length+' pengingat H-1 untuk 120 hari ke depan.':'Semua pengingat H-1 telah dinonaktifkan.';
 return {...result,count:events.length};
}
function zakatView(){
 const v=read('quran-zakat-input',{gold:0,income:0,savings:0,goldGram:0,fitrah:0,people:1,haul:false});
 return '<section class="panel tool ibadah-feature-panel"><label>PERHITUNGAN ZAKAT</label><h2>Kalkulator Zakat</h2><p>Hitung estimasi kewajiban berdasarkan nisab emas 85 gram dan ketentuan yang dipilih.</p><div class="zakat-gold-reference"><label>Harga emas 24K per gram (Rp)<input type="number" min="0" id="z-gold" value="'+v.gold+'"></label><small id="gold-price-status" class="feature-source">Harga spot emas dapat diperbarui dari sumber online atau dimasukkan manual.</small><button type="button" class="reset" data-feature-action="zakat-price">Ambil harga emas terkini</button></div><div class="zakat-tabs"><button type="button" class="active" data-zakat-tab="income">Penghasilan</button><button type="button" data-zakat-tab="savings">Tabungan / Emas</button><button type="button" data-zakat-tab="fitrah">Fitrah</button></div><div class="zakat-tab-panel" data-zakat-panel="income"><h3>Zakat Penghasilan</h3><label class="tracker-field">Penghasilan per bulan (Rp)<input type="number" min="0" id="z-income" value="'+v.income+'"></label><p class="feature-note">Estimasi 2,5% dari penghasilan tahunan apabila mencapai nisab tahunan. Metode perhitungan dapat berbeda menurut fatwa/amil setempat.</p></div><div class="zakat-tab-panel" data-zakat-panel="savings" hidden><h3>Zakat Tabungan dan Emas</h3><label class="tracker-field">Tabungan / harta simpanan (Rp)<input type="number" min="0" id="z-savings" value="'+v.savings+'"></label><label class="tracker-field">Emas yang dimiliki (gram)<input type="number" min="0" step=".01" id="z-grams" value="'+v.goldGram+'"></label><label class="tracker-check"><input type="checkbox" id="z-haul" '+(v.haul?'checked':'')+'><span>Harta telah dimiliki selama 1 tahun Hijriah (haul)</span></label><p class="feature-note">Estimasi zakat 2,5% apabila nilai harta mencapai nisab dan telah memenuhi haul.</p></div><div class="zakat-tab-panel" data-zakat-panel="fitrah" hidden><h3>Zakat Fitrah</h3><label class="tracker-field">Besaran zakat fitrah per orang (Rp)<input type="number" min="0" id="z-fitrah" value="'+v.fitrah+'"></label><label class="tracker-field">Jumlah jiwa<input type="number" min="1" id="z-people" value="'+v.people+'"></label><p class="feature-note">Masukkan besaran resmi yang berlaku di wilayahmu. Zakat fitrah tidak dihitung menggunakan nisab emas.</p></div><div id="zakat-results" class="zakat-results"></div><p class="feature-note">Hasil merupakan estimasi edukatif, bukan penetapan hukum atau pengganti konsultasi dengan amil zakat. Harga spot emas dunia bukan harga jual emas Antam/toko.</p><button class="gold-button" data-feature-action="zakat-calc">Hitung zakat</button></section>';
}
function inspirationView(){
 return '<section class="panel tool ibadah-feature-panel"><label>KARTU ISLAMI</label><h2>Inspirasi Ayat</h2><p>Buat gambar kartu ayat atau doa untuk disimpan dan dibagikan.</p><label class="tracker-field">Teks ayat atau doa<textarea id="inspire-text" rows="4" placeholder="Tuliskan kutipan ayat atau doa..."></textarea></label><label class="tracker-field">Sumber / referensi<input id="inspire-source" placeholder="Contoh: QS. Al-Insyirah: 5–6"></label><div class="inspire-preview" id="inspire-preview"><span>۞ QURAN PREMIUM</span><p>Pratinjau kartu akan tampil setelah tombol Buat kartu ditekan.</p><small>QURAN PREMIUM</small></div><button class="gold-button" data-feature-action="inspire-preview">Buat kartu</button><button class="gold-button inspire-secondary" data-feature-action="inspire-save">Simpan kartu PNG</button><button class="reset" data-feature-action="inspire-share">Bagikan kartu</button><small id="inspire-status" class="feature-source" aria-live="polite"></small><p class="feature-note">Periksa kembali teks dan referensi ayat sebelum menyimpan atau membagikannya.</p></section>';
}
export function renderIbadahFeature(name){
 if(name==='adhkar'||name==='matsurat')return matsuratView(); if(name==='tracker')return trackerView(); if(name==='hijri')return hijriView(); if(name==='zakat')return zakatView(); if(name==='inspiration')return inspirationView(); return '';
}
async function loadGoldPrice(toast){
 const status=document.getElementById('gold-price-status'),input=document.getElementById('z-gold');
 try{
  if(status)status.textContent='Mengambil harga spot emas dan kurs USD/IDR…';
  const [goldResponse,fxResponse]=await Promise.all([fetch('https://api.gold-api.com/price/XAU',{cache:'no-store'}),fetch('https://open.er-api.com/v6/latest/USD',{cache:'no-store'})]);
  if(!goldResponse.ok||!fxResponse.ok)throw new Error('Sumber harga belum dapat diakses.');
  const gold=await goldResponse.json(),fx=await fxResponse.json(),usdPerOunce=Number(gold.price),idrPerUsd=Number(fx.rates?.IDR);
  if(!(usdPerOunce>0&&idrPerUsd>0))throw new Error('Data harga emas atau kurs tidak valid.');
  const perGram=Math.round(usdPerOunce*idrPerUsd/31.1034768);
  if(input)input.value=String(perGram);
  const saved=read('quran-zakat-input',{income:0,savings:0,goldGram:0,fitrah:0,people:1,haul:false});saved.gold=perGram;write('quran-zakat-input',saved);calcZakat();
  const stamp=gold.updatedAt||gold.timestamp||fx.time_last_update_utc||'waktu pembaruan tidak disediakan';
  if(status)status.textContent='Estimasi spot emas 24K: Rp '+perGram.toLocaleString('id-ID')+'/gram · '+String(stamp)+' · Sumber: Gold-API & kurs USD/IDR';
  toast('Harga spot emas berhasil diperbarui.');
 }catch(error){if(status)status.textContent='Harga otomatis gagal diambil. Masukkan harga emas secara manual; kalkulator tetap dapat digunakan.';toast(error?.message||'Harga emas tidak tersedia.');}
}
function calcZakat(){
 const n=id=>Math.max(0,Number(document.getElementById(id)?.value)||0),gold=n('z-gold'),nisab=gold*85,income=n('z-income')*12,savings=n('z-savings')+n('z-grams')*gold,fitrah=n('z-fitrah')*n('z-people'),haul=!!document.getElementById('z-haul')?.checked,hasPrice=gold>0;
 const incomeDue=hasPrice&&income>=nisab?income*.025:0,savingsDue=hasPrice&&haul&&savings>=nisab?savings*.025:0;
 const rupiah=x=>'Rp '+Math.round(x).toLocaleString('id-ID'),priceNote=hasPrice?'Mencapai nisab':'Nisab belum dapat diperiksa: masukkan harga emas';
 const box=document.getElementById('zakat-results');if(box)box.innerHTML='<div><span>Nisab 85 gram emas</span><b>'+(hasPrice?rupiah(nisab):'Belum tersedia')+'</b></div><div><span>Zakat penghasilan (estimasi tahunan)</span><b>'+rupiah(incomeDue)+'</b><small>'+(hasPrice?(income>=nisab?'Mencapai nisab':'Belum mencapai nisab'):priceNote)+'</small></div><div><span>Zakat tabungan dan emas</span><b>'+rupiah(savingsDue)+'</b><small>'+(!hasPrice?priceNote:!haul?'Belum dihitung karena haul belum dikonfirmasi':savings>=nisab?'Mencapai nisab':'Belum mencapai nisab')+'</small></div><div><span>Zakat fitrah</span><b>'+rupiah(fitrah)+'</b><small>Nominal masukan × jumlah jiwa</small></div>';
}
let inspirationBlob=null;
let inspirationObjectUrl=null;
function createInspirationBlob(){
 const value=document.getElementById('inspire-text')?.value.trim()||'';
 const source=document.getElementById('inspire-source')?.value.trim()||'';
 if(!value)throw new Error('Masukkan kutipan ayat atau doa terlebih dahulu.');
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
 const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas tidak tersedia pada perangkat ini.');
 const grad=ctx.createLinearGradient(0,0,1080,1350);grad.addColorStop(0,'#174b3b');grad.addColorStop(.55,'#0d3027');grad.addColorStop(1,'#061b16');
 ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1350);
 ctx.strokeStyle='#d8b66a';ctx.lineWidth=3;ctx.strokeRect(42,42,996,1266);
 ctx.strokeStyle='rgba(216,182,106,.35)';ctx.lineWidth=1;ctx.strokeRect(58,58,964,1234);
 ctx.textAlign='center';ctx.direction='ltr';ctx.fillStyle='#e6c77e';ctx.font='bold 34px sans-serif';ctx.fillText('۞  QURAN PREMIUM  ۞',540,145);
 const rtl=/[\u0600-\u06FF]/.test(value);ctx.direction=rtl?'rtl':'ltr';
 let fontSize=48,lines=[];
 const wrap=()=>{ctx.font=fontSize+'px serif';const result=[];let line='';for(const word of value.split(/\s+/)){const test=line?line+' '+word:word;if(ctx.measureText(test).width>850&&line){result.push(line);line=word;}else line=test;}if(line)result.push(line);return result;};
 lines=wrap();while(lines.length>13&&fontSize>26){fontSize-=2;lines=wrap();}
 if(lines.length>13)lines=lines.slice(0,12).concat(lines.slice(12,13).map(x=>x.slice(0,90)+'…'));
 const lineHeight=Math.round(fontSize*1.55),totalHeight=lines.length*lineHeight,startY=690-totalHeight/2+fontSize/2;
 ctx.fillStyle='#fbf7e9';lines.forEach((line,index)=>ctx.fillText(line,540,startY+index*lineHeight,850));
 ctx.direction='ltr';ctx.fillStyle='#e2c477';ctx.font='27px sans-serif';ctx.fillText(source.slice(0,90)||'Quran Premium',540,1110,880);
 ctx.font='20px sans-serif';ctx.fillText('QURAN PREMIUM · TEMAN DEKAT DALAM SETIAP AYAT',540,1200,900);
 return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Gambar kartu gagal dibuat.')),'image/png'));
}
async function buildInspirationPreview(){
 const status=document.getElementById('inspire-status'),box=document.getElementById('inspire-preview');
 try{
  if(status)status.textContent='Membuat gambar kartu…';
  const blob=await createInspirationBlob();inspirationBlob=blob;
  if(inspirationObjectUrl)URL.revokeObjectURL(inspirationObjectUrl);
  inspirationObjectUrl=URL.createObjectURL(blob);
  if(box)box.innerHTML='<img class="inspire-card-image" src="'+inspirationObjectUrl+'" alt="Pratinjau kartu inspirasi ayat">';
  if(status)status.textContent='Kartu berhasil dibuat. Kamu bisa menyimpan PNG atau membagikannya.';
  return blob;
 }catch(error){if(status)status.textContent=error.message;throw error;}
}
function downloadInspiration(blob){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='inspirasi-quran-premium.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
async function shareInspiration(){
 const blob=await createInspirationBlob();inspirationBlob=blob;
 const native=window.Capacitor?.Plugins?.InspirationShare;
 if(native?.share){
  const buffer=await blob.arrayBuffer(),bytes=new Uint8Array(buffer);let binary='';
  for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
  await native.share({base64:btoa(binary),filename:'inspirasi-quran-premium.png'});
  return;
 }
 const file=new File([blob],'inspirasi-quran-premium.png',{type:'image/png'});
 if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'Inspirasi Quran Premium'});return;}
 downloadInspiration(blob);
}
export async function handleIbadahFeatureClick(button,toast){
 if(button.dataset.shareQuote){try{await shareQuote(button.dataset.shareQuote,button.dataset.shareSource||'Quran Premium');}catch(error){if(error?.name!=='AbortError')toast('Kartu belum dapat dibagikan.');}return true;}
 if(button.dataset.zakatTab){const tab=button.dataset.zakatTab;document.querySelectorAll('[data-zakat-tab]').forEach(x=>x.classList.toggle('active',x.dataset.zakatTab===tab));document.querySelectorAll('[data-zakat-panel]').forEach(x=>x.hidden=x.dataset.zakatPanel!==tab);return true;}
 if(button.dataset.matsuratVersion){matsuratState.version=button.dataset.matsuratVersion;matsuratState.index=0;const box=document.querySelector('#tool');if(box)box.innerHTML=matsuratView();return true;}
 if(button.dataset.matsuratPeriod){matsuratState.period=button.dataset.matsuratPeriod;matsuratState.index=0;const box=document.querySelector('#tool');if(box)box.innerHTML=matsuratView();return true;}
 if(button.dataset.matsuratMove){const dataset=matsuratState.version==='kubra'?matsuratKubra:matsuratSughra,section=dataset.sections.find(x=>x.time===matsuratState.period)||dataset.sections[0];matsuratState.index=(matsuratState.index+Number(button.dataset.matsuratMove)+section.items.length)%section.items.length;const box=document.querySelector('#tool');if(box)box.innerHTML=matsuratView();return true;}
 if(button.hasAttribute('data-matsurat-count')){const dataset=matsuratState.version==='kubra'?matsuratKubra:matsuratSughra,section=dataset.sections.find(x=>x.time===matsuratState.period)||dataset.sections[0],index=matsuratState.index,item=section.items[index];if(!item)return true;const key=matsuratTodayKey()+index,target=Math.max(1,Number(item.repeat)||1);matsuratState.counts[key]=Math.min(target,(Number(matsuratState.counts[key])||0)+1);write('quran-matsurat-progress',matsuratState.counts);const count=document.getElementById('matsurat-count');if(count)count.textContent=matsuratState.counts[key];if(matsuratState.counts[key]>=target){button.textContent='Selesai ✓';button.disabled=true;button.closest('.matsurat-card')?.classList.add('is-complete');}const total=section.items.filter((x,i)=>(Number(matsuratState.counts[matsuratTodayKey()+i])||0)>=Number(x.repeat||1)).length;const progress=document.getElementById('matsurat-progress-count'),bar=document.getElementById('matsurat-progress-bar');if(progress)progress.textContent=total+' / '+section.items.length;if(bar)bar.style.width=Math.round(total/section.items.length*100)+'%';return true;}
 const action=button.dataset.featureAction;if(!action)return false;
 if(action==='tracker-reset-goal'){
  if(!window.confirm('Reset Target Khatam ke 0? Riwayat ayat yang pernah ditandai dan checklist ibadah harian tetap disimpan.'))return true;
  const state=read('quran-tracker-v2',null)||{goal:{targetDays:60,totalVerses:6236,dailyTarget:104,streakDays:7},days:{}};
  state.goal={...state.goal,khatamReadAyahs:[],currentVerse:0,currentJuz:1,currentPage:1};
  write('quran-tracker-v2',state);
  const legacy=read('quran-mutabaah',{});legacy.totalJuz=0;write('quran-mutabaah',legacy);
  const view=button.closest('.tracker-v2');if(view)view.outerHTML=trackerView();
  toast('Target khatam berhasil direset. Riwayat checklist ibadah tetap tersimpan.');
  return true;
 }
 if(action==='matsurat-reset'){const prefix=matsuratTodayKey();Object.keys(matsuratState.counts).filter(k=>k.startsWith(prefix)).forEach(k=>delete matsuratState.counts[k]);write('quran-matsurat-progress',matsuratState.counts);const box=document.querySelector('#tool');if(box)box.innerHTML=matsuratView();return true;}
 if(action==='adhkar-prev'||action==='adhkar-next'){adhkarState.index=(adhkarState.index+(action==='adhkar-next'?1:-1)+adhkar.length)%adhkar.length;adhkarState.count=0;const box=document.querySelector('#tool');if(box)box.innerHTML=adhkarView();return true;}
 if(action==='adhkar-tap'){const item=adhkar[adhkarState.index];adhkarState.count=Math.min(item.count,adhkarState.count+1);const count=document.getElementById('adhkar-count');if(count)count.textContent=adhkarState.count;if(adhkarState.count===item.count){toast('Hitungan dzikir selesai.');if(navigator.vibrate)navigator.vibrate([35,45,35]);button.textContent='Selesai ✓';}return true;}
 if(action==='adhkar-reset'){adhkarState.count=0;const count=document.getElementById('adhkar-count');if(count)count.textContent='0';return true;}
 if(action==='tracker-save'){
  const key=todayKey(),data=read('quran-mutabaah',{}),old=data[key]||{},state=read('quran-tracker-v2',null)||{goal:{targetDays:60,totalVerses:6236,currentVerse:0,currentJuz:1,currentPage:1,dailyTarget:104},days:{}};
  const items={};document.querySelectorAll('[data-tracker-item]').forEach(x=>items[x.dataset.trackerItem]=x.checked);
  const existingDay=state.days[key]||{};state.days[key]={...existingDay,items,readPages:Array.isArray(existingDay.readPages)?existingDay.readPages:[]};write('quran-tracker-v2',state);
  old.prayers=['fajr','dhuhr','asr','maghrib','isha'].filter(id=>items[id]).map(id=>({fajr:'Subuh',dhuhr:'Zuhur',asr:'Ashar',maghrib:'Magrib',isha:'Isya'})[id]);
  old.sunnah=['dhuha','tahajud'].filter(id=>items[id]).map(id=>({dhuha:'Dhuha',tahajud:'Tahajud'})[id]);old.pages=state.days[key].readPages.length;data[key]=old;data.totalJuz=Math.min(30,Math.max(0,state.goal.currentJuz||1));write('quran-mutabaah',data);
  const box=document.querySelector('#tool');if(box)box.innerHTML=trackerView();else{const view=document.querySelector('.tracker-v2');if(view)view.outerHTML=trackerView();}
  const tile=document.querySelector('[data-tool="tracker"] small');if(tile)tile.textContent='Target khatam: '+Math.round(state.goal.currentVerse/state.goal.totalVerses*100)+'% selesai';
  toast('Mutaba’ah hari ini disimpan.');return true;
 }
 if(action==='zakat-price'){await loadGoldPrice(toast);return true;}
 if(action==='zakat-calc'){const data={gold:Number(document.getElementById('z-gold').value)||0,income:Number(document.getElementById('z-income').value)||0,savings:Number(document.getElementById('z-savings').value)||0,goldGram:Number(document.getElementById('z-grams').value)||0,fitrah:Number(document.getElementById('z-fitrah').value)||0,people:Number(document.getElementById('z-people').value)||1,haul:!!document.getElementById('z-haul').checked};write('quran-zakat-input',data);calcZakat();return true;}
 if(action==='hijri-notify'){try{const plugin=window.Capacitor?.Plugins?.PrayerReminder;if(!plugin)throw new Error('Plugin notifikasi Android belum tersedia.');await plugin.requestNotificationPermission();const reminders=read('quran-hijri-reminders',{fast:false,events:false});const result=await scheduleHijriReminders(reminders);toast('Pengingat H-1 dijadwalkan: '+result.count+' tanggal.');}catch(error){toast(error?.message||'Pengingat belum dapat dijadwalkan.');}return true;}
 if(action==='inspire-preview'){try{await buildInspirationPreview();}catch(error){toast(error.message||'Kartu gagal dibuat.');}return true;}
 if(action==='inspire-save'){try{const blob=await buildInspirationPreview();downloadInspiration(blob);toast('Kartu PNG disiapkan untuk disimpan.');}catch(error){toast(error.message||'Kartu gagal disimpan.');}return true;}
 if(action==='inspire-share'){try{await shareInspiration();}catch(error){if(error?.name!=='AbortError')toast(error?.message||'Kartu belum dapat dibagikan.');}return true;}
 return true;
}
export function handleIbadahFeatureInput(event){
 if(event.target.id==='z-gold'||event.target.id==='z-income'||event.target.id==='z-savings'||event.target.id==='z-grams'||event.target.id==='z-fitrah'||event.target.id==='z-people'||event.target.id==='z-haul')calcZakat();
}
export async function handleIbadahFeatureChange(event){
 if(event.target.matches('[data-tracker-check]'))return;
 if(event.target.dataset.hijriReminder){const data=read('quran-hijri-reminders',{fast:false,events:false});data[event.target.dataset.hijriReminder]=event.target.checked;write('quran-hijri-reminders',data);try{const plugin=window.Capacitor?.Plugins?.PrayerReminder;if(plugin){if(event.target.checked)await plugin.requestNotificationPermission();await scheduleHijriReminders(data);}}catch(error){const status=document.getElementById('hijri-reminder-status');if(status)status.textContent='Pengingat belum berhasil dijadwalkan. Periksa izin notifikasi dan alarm Android.';console.warn('Pengingat Hijriah:',error);}return;}
 if(event.target.id==='tracker-total'||event.target.id==='tracker-pages')return;
 handleIbadahFeatureInput(event);
}
