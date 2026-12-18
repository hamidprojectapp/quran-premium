import './style.css';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { Geolocation } from '@capacitor/geolocation';
import {dailyDuas} from './data/daily-duas.js';
import {renderIbadahFeature,handleIbadahFeatureClick,handleIbadahFeatureInput,handleIbadahFeatureChange} from './ibadah-features.js';
import {getSurahs,getSurah,getAyah,getJuz,getJuzAudio, getBismillahAudio,getSurahAudio,searchAyahs,getSurahWordTranslations,getSurahTafsir} from './services/quran-api.js';
const app=document.querySelector('#app');
const S={page:'home',surahs:[],surah:null,detailType:'surah',detailName:'',search:'',searchAyahQuery:'',searchResults:[],searchLoading:false,bookmarks:JSON.parse(localStorage.getItem('quran-bookmarks')||'[]'),last:JSON.parse(localStorage.getItem('quran-last-read')||'null'),loading:false,reciter:localStorage.getItem('quran-reciter')||'ar.alafasy',arabicSize:localStorage.getItem('quran-arabic-size')||'30',translationSize:localStorage.getItem('quran-translation-size')||'13',lineSpacing:localStorage.getItem('quran-line-spacing')||'2.0',theme:localStorage.getItem('quran-theme')||'dark',wordTranslations:{},showWordTranslation:false,quranList:'surah',detailReturnPage:'quran',ibadahTool:null,previousIbadahTool:null,dailyVerse:null,dailyVerses:[],dailyVerseDay:'',dailyVerseLoading:false,dailyVerseError:false};
let tasbih=0;
let equranDuas=[];
let doaGroup='Semua';
let doaQuery='';
let doaSelected=null;
let doaLoading=false;
let audioPlayer=null;
let activeAudioButton=null;
let qiblaListener=null;
let qiblaBearing=0;
let currentHeading=0;
let prayerCountdownTimer=null;
let dashboardPrayerTimer=null;
let prayerSchedule=JSON.parse(localStorage.getItem('quran-prayer-schedule')||'null');
let prayerAlarmSyncAt=0;
let prayerLocation=JSON.parse(localStorage.getItem('quran-prayer-location')||'null');
const defaultPrayerSettings=()=>Object.fromEntries(['Subuh','Zuhur','Ashar','Magrib','Isya'].map(n=>[n,{enabled:true,lead:'0',sound:n==='Subuh'?'fajr':'adhan'}]));
let prayerSettings=JSON.parse(localStorage.getItem('quran-prayer-settings')||'null')||defaultPrayerSettings();
function updateQiblaDisplay(){const ring=document.querySelector('#qibla-ring');const needle=document.querySelector('#qibla-needle');if(ring)ring.style.transform='rotate('+(-currentHeading)+'deg)';if(needle)needle.style.transform='translate(-50%,-50%) rotate('+((qiblaBearing-currentHeading+360)%360)+'deg)';}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SURAH_MEANINGS={
1:'Pembukaan',2:'Sapi Betina',3:'Keluarga Imran',4:'Wanita',5:'Hidangan',6:'Binatang Ternak',7:'Tempat Tertinggi',8:'Rampasan Perang',9:'Pengampunan',10:'Nabi Yunus',11:'Nabi Hud',12:'Nabi Yusuf',13:'Guruh',14:'Nabi Ibrahim',15:'Al-Hijr',16:'Lebah',17:'Perjalanan Malam',18:'Gua',19:'Maryam',20:'Taha',21:'Para Nabi',22:'Haji',23:'Orang-orang Mukmin',24:'Cahaya',25:'Pembeda',26:'Para Penyair',27:'Semut',28:'Kisah-Kisah',29:'Laba-laba',30:'Bangsa Romawi',31:'Luqman',32:'Sujud',33:'Golongan yang Bersekutu',34:'Kaum Saba’',35:'Pencipta',36:'Yasin',37:'Yang Bersaf-saf',38:'Sad',39:'Rombongan',40:'Yang Maha Pengampun',41:'Yang Dijelaskan',42:'Musyawarah',43:'Perhiasan',44:'Kabut',45:'Yang Berlutut',46:'Bukit Pasir',47:'Nabi Muhammad',48:'Kemenangan',49:'Kamar-Kamar',50:'Qaf',51:'Angin yang Menerbangkan',52:'Bukit',53:'Bintang',54:'Bulan',55:'Maha Pengasih',56:'Hari Kiamat',57:'Besi',58:'Wanita yang Mengajukan Gugatan',59:'Pengusiran',60:'Wanita yang Diuji',61:'Barisan',62:'Hari Jumat',63:'Orang-orang Munafik',64:'Hari Dinampakkan Kesalahan',65:'Talak',66:'Pengharaman',67:'Kerajaan',68:'Pena',69:'Hari yang Pasti Terjadi',70:'Tempat-Tempat Naik',71:'Nabi Nuh',72:'Jin',73:'Orang yang Berselimut',74:'Orang yang Berkemul',75:'Hari Kiamat',76:'Manusia',77:'Malaikat yang Diutus',78:'Berita Besar',79:'Malaikat yang Mencabut Nyawa',80:'Bermuka Masam',81:'Penggulungan',82:'Terbelah',83:'Orang-orang Curang',84:'Terbelah',85:'Gugusan Bintang',86:'Yang Datang pada Malam Hari',87:'Yang Maha Tinggi',88:'Hari Pembalasan',89:'Fajar',90:'Negeri',91:'Matahari',92:'Malam',93:'Waktu Duha',94:'Kelapangan',95:'Buah Tin',96:'Segumpal Darah',97:'Kemuliaan',98:'Bukti Nyata',99:'Guncangan',100:'Kuda Perang yang Berlari Kencang',101:'Hari Kiamat',102:'Bermegah-megahan',103:'Masa',104:'Pengumpat',105:'Gajah',106:'Suku Quraisy',107:'Barang-barang Berguna',108:'Nikmat yang Banyak',109:'Orang-orang Kafir',110:'Pertolongan',111:'Gejolak Api',112:'Ikhlas',113:'Waktu Subuh',114:'Manusia'
};
const iconSvg=name=>{const paths={home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',book:'<path d="M12 7v14"/><path d="M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2h-4a3 3 0 0 0-3 2 3 3 0 0 0-3-2H5a2 2 0 0 1-2-2z"/>',bookmark:'<path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-4-6 4z"/>',compass:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z"/>',settings:'<path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/><path d="m19.4 15 .1.1 1.1.9-1.5 2.6-1.4-.6a8 8 0 0 1-1.5.9l-.2 1.5h-3l-.2-1.5a8 8 0 0 1-1.5-.9l-1.4.6-1.5-2.6 1.1-.9a7 7 0 0 1 0-1.8l-1.1-.9 1.5-2.6 1.4.6a8 8 0 0 1 1.5-.9l.2-1.5h3l.2 1.5a8 8 0 0 1 1.5.9l1.4-.6 1.5 2.6-1.1.9a7 7 0 0 1 0 1.8z" transform="translate(-1 -1)"/>',heart:'<path d="M20.8 8.8c0 4.2-8.8 10-8.8 10s-8.8-5.8-8.8-10A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7z"/>',tasbih:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3"/><path d="M12 3.5V2"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',star:'<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',back:'<path d="m15 18-6-6 6-6"/>'};return '<svg class="ui-icon-svg" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(paths[name]||paths.book)+'</svg>';};
const save=()=>localStorage.setItem('quran-bookmarks',JSON.stringify(S.bookmarks));
const nav=(p,t,i)=>'<button class="nav-item '+(S.page===p?'active':'')+'" data-page="'+p+'"><span class="nav-icon">'+iconSvg(i)+'</span><span class="nav-label">'+t+'</span></button>';
function render(){
 const pageHeader=S.page==='settings'?'<header class="settings-header"><div class="settings-header-copy"><h1>Pengaturan</h1><b>Quran Premium</b><small>Teman dekat dalam setiap ayat</small></div><span class="profile settings-brand">A</span></header>':'<header><div class="logo">۞</div><div><b>Quran <em>Premium</em></b><small>Teman dekat dalam setiap ayat</small></div><span class="profile">A</span></header>';
 app.innerHTML='<div class="shell">'+pageHeader+'<main>'+content()+'</main><nav>'+nav('home','Beranda','home')+nav('quran','Al-Qur’an','book')+nav('bookmark','Tersimpan','bookmark')+nav('ibadah','Ibadah','compass')+nav('settings','Pengaturan','settings')+'</nav></div>';if(S.page==='home'){updatePrayerCountdown();if(!dashboardPrayerTimer)dashboardPrayerTimer=setInterval(updatePrayerCountdown,1000);}
}
function content(){
 if(S.page==='home')return home();
 if(S.page==='quran')return quran();
 if(S.page==='detail')return detail();
 if(S.page==='bookmark')return bookmarks();
 if(S.page==='ibadah')return ibadah();
 if(S.page==='tracker')return '<div class="tracker-screen"><button class="back tracker-screen-back" data-tracker-back>‹ Kembali ke Ruang Ibadah</button>'+renderIbadahFeature('tracker')+'</div>';
 if(S.page==='ibadah-feature')return '<div class="tracker-screen"><button class="back tracker-screen-back" data-feature-back>‹ Kembali ke Ruang Ibadah</button><div id="tool"></div></div>';
 const reciters=[['equran.01','Abdullah Al-Juhany'],['equran.02','Abdul-Muhsin Al-Qasim'],['ar.abdurrahmaansudais','Abdurrahman As-Sudais'],['equran.04','Ibrahim Al-Dossari'],['ar.alafasy','Misyari Rasyid Al-Afasi'],['equran.06','Yasser Al-Dosari']];
 const arabicOptions=[['26','Kecil'],['30','Sedang'],['34','Besar'],['38','Sangat besar']];
 const translationOptions=[['12','Kecil'],['13','Sedang'],['15','Besar'],['17','Sangat besar']];
 const spacingOptions=[['1.6','Rapat'],['2.0','Normal'],['2.4','Renggang'],['2.8','Sangat renggang']];
 const selected=(items,value)=>items.find(x=>x[0]===value)?.[1]||items[0][1];
 const qari=reciters.find(r=>r[0]===S.reciter)?.[1]||reciters[0][1];
 const apiStatus=navigator.onLine?'online':'offline';
 return '<div class="settings-page"><section class="settings-card settings-audio"><button class="settings-audio-icon" data-native-picker="reciter" aria-label="Pilih qari">◖))</button><button class="settings-audio-copy" data-native-picker="reciter"><b>Audio &amp; Murottal</b><span>Qari: <strong>'+esc(qari)+'</strong></span></button><span class="settings-chevron">›</span></section>'+
 '<section class="settings-card"><h2>Mode baca nyaman</h2><div class="setting-line"><span>Ukuran tulisan Arab</span><button data-native-picker="arabic">'+selected(arabicOptions,S.arabicSize)+'</button></div><div class="setting-line"><span>Ukuran terjemahan</span><button data-native-picker="translation">'+selected(translationOptions,S.translationSize)+'</button></div><div class="setting-line"><span>Jarak antarbaris</span><button data-native-picker="spacing">'+selected(spacingOptions,S.lineSpacing)+'</button></div></section>'+
 '<section class="settings-card"><h2>Tema aplikasi</h2><div class="theme-options"><button class="theme-choice '+(S.theme==='dark'?'selected':'')+'" data-theme-choice="dark">Gelap</button><button class="theme-choice '+(S.theme==='light'?'selected':'')+'" data-theme-choice="light">Terang</button><button class="theme-choice '+(S.theme==='system'?'selected':'')+'" data-theme-choice="system">Sistem</button></div></section>'+
 '<section class="settings-card settings-data"><h2>Data Al-Qur\'an</h2><div class="data-line"><span>Sumber data utama</span><strong>eQuran API v2</strong></div><div class="data-line"><span>Status koneksi</span><strong class="api-status '+apiStatus+'"><i></i>'+apiStatus+'</strong></div></section>'+
 '<section class="settings-card settings-about"><h3>TENTANG APLIKASI</h3><div class="credit-row"><span>Developer</span><b>Abdul Hamid</b></div><div class="credit-row"><span>UI/UX Design</span><b>Abdul Hamid</b></div><div class="credit-row"><span>Project Owner</span><b>Abdul Hamid</b></div><div class="credit-row"><span>Versi Aplikasi</span><b>1.0.5</b></div><a class="github-project-link" href="https://github.com/hamidprojectapp/quran-premium" target="_blank" rel="noopener noreferrer"><span>GitHub Project</span><b>hamidprojectapp/quran-premium</b></a><div class="credit-row"><span>Referensi pentashihan</span><b>Lajnah Pentashihan Mushaf Al-Qur\'an, Kementerian Agama Republik Indonesia</b></div></section><p class="settings-copyright">Copyright © '+new Date().getFullYear()+' Hamid Project. All rights reserved.</p></div>';
}
function dashboardIcon(name){
 const icons={
 mushaf:'<svg viewBox="0 0 72 72"><path d="M9 19c9-5 18-3 27 4v35c-9-7-18-9-27-4zM63 19c-9-5-18-3-27 4v35c9-7 18-9 27-4z" fill="#d9b76b" stroke="#f0d797" stroke-width="2"/><path d="M36 23v35M12 60h48M18 64h36" fill="none" stroke="#80602c" stroke-width="2"/></svg>',
 bookmark:'<svg viewBox="0 0 72 72"><path d="M20 12a5 5 0 0 1 5-5h22a5 5 0 0 1 5 5v54L36 53 20 66z" fill="#d9b76b" stroke="#f0d797" stroke-width="2"/></svg>',
 mosque:'<svg viewBox="0 0 72 72"><path d="M9 31h54v34H9z" fill="#d9b76b"/><path d="M22 31c0-10 6-17 14-17s14 7 14 17z" fill="#e8ca82" stroke="#f4dfa8" stroke-width="2"/><path d="M4 28V13l5-6 5 6v15M58 28V13l5-6 5 6v15" fill="#d9b76b" stroke="#f0d797" stroke-width="2"/><path d="M29 65V47a7 7 0 0 1 14 0v18" fill="#173c30" stroke="#f0d797" stroke-width="2"/></svg>',
 tasbih:'<svg viewBox="0 0 72 72"><path d="M36 8c-15 0-23 9-23 24v13c0 12 9 20 23 20s23-8 23-20V32C59 17 51 8 36 8z" fill="#d9b76b" stroke="#f0d797" stroke-width="2"/><rect x="23" y="18" width="26" height="19" rx="8" fill="#173c30"/><circle cx="36" cy="49" r="8" fill="#173c30"/><circle cx="36" cy="49" r="3" fill="#e7cb85"/></svg>'
 };
 return '<span class="dashboard-art dashboard-art-'+name+'">'+icons[name]+'</span>';
}
function home(){
 const lastName=S.last?(S.surahs.find(x=>x.number===Number(S.last.number))?.englishName||S.last.name):'';
 const last=S.last?'<button class="continue dashboard-last" data-open="'+S.last.number+'" data-ayah="'+(S.last.ayah||1)+'"><span class="last-bookmark">۞</span><div><b>Terakhir dibaca: '+esc(lastName)+' ('+S.last.number+':'+S.last.ayah+')</b><small>Lanjutkan dari ayat terakhir</small></div><strong>Lanjutkan</strong></button>':'<button class="continue dashboard-last" data-page="quran"><span class="last-bookmark">۞</span><div><b>Mulai membaca Al-Qur’an</b><small>Pilih surah untuk memulai</small></div><strong>Mulai</strong></button>';
 const nextPrayer=getNextPrayerInfo();
 const timings=prayerSchedule?.timings||{};
 const prayerItems=[['Subuh',timings.Fajr],['Zuhur',timings.Dhuhr],['Ashar',timings.Asr],['Maghrib',timings.Maghrib],['Isya',timings.Isha]];
 const hijri=prayerSchedule?.date?.hijri;
 const hijriDate=hijri?(hijri.day+' '+(hijri.month?.en||hijri.month?.ar||'')+' '+hijri.year+' H'):'Tanggal Hijriah mengikuti jadwal lokasi';
 const locationName=prayerLocation?.city||'Mendeteksi lokasi…';
 const prayerCard='<section class="dashboard-prayer-card"><div class="dashboard-prayer-head"><div><h2>Jadwal Sholat &amp; Lokasi</h2><div class="dashboard-prayer-meta"><span id="dashboard-location-name">⌖ '+esc(locationName)+'</span><time>'+esc(hijriDate)+'</time></div></div></div><div class="dashboard-prayer-next"><div><strong id="dashboard-next-name">'+esc(nextPrayer?.name||'—')+'</strong><b id="dashboard-next-time">'+(nextPrayer?esc(nextPrayer.time):'--:--')+'</b><small>Sholat berikutnya</small></div><span id="dashboard-prayer-countdown">--:--:--</span></div><div class="dashboard-prayer-times">'+prayerItems.map(([name,time])=>'<div class="'+(nextPrayer?.name===name?'active':'')+'"><span>'+name+'</span><b>'+ (time?esc(String(time).slice(0,5)):'--:--')+'</b></div>').join('')+'</div></section>';
 const verses=Array.isArray(S.dailyVerses)?S.dailyVerses:(S.dailyVerse?[S.dailyVerse]:[]);
 const verseCards=verses.map((v,i)=>'<article class="dashboard-verse-slide"><small>AYAT HARIAN · '+(i+1)+'</small><div class="dashboard-verse-arabic">'+esc(v.arabic)+'</div><p>'+esc(v.translation)+'</p><b>QS. '+esc(v.surah)+' : '+v.ayah+'</b></article>').join('');
 const verseContent=verseCards?'<div class="dashboard-verse-carousel" aria-label="Ayat harian">'+verseCards+'</div>':S.dailyVerseLoading?'<div class="daily-verse-loading">Memuat ayat harian...</div>':S.dailyVerseError?'<div class="daily-verse-loading">Ayat harian belum dapat dimuat.</div><button class="daily-verse-retry" data-refresh-daily-verse>Coba lagi</button>':'<div class="daily-verse-loading">Menyiapkan ayat harian...</div>';
 return '<section class="hero hero-quran dashboard-welcome"><label>Assalamu’alaikum</label></section>'+prayerCard+'<section class="dashboard-daily-section"><div class="heading"><h2>Ayat Harian</h2><small>Geser untuk membaca ayat lainnya</small></div>'+verseContent+'</section><section class="dashboard-last-section"><div class="heading"><h2>Terakhir dibaca</h2></div>'+last+'</section><div class="heading dashboard-menu-heading"><h2>Menu utama</h2></div><div class="tiles dashboard-tiles"><button data-page="quran">'+dashboardIcon('mushaf')+'<span class="tile-title">Mushaf</span><small>Mushaf Al-Qur’an</small></button><button data-page="bookmark">'+dashboardIcon('bookmark')+'<span class="tile-title">Bookmark</span><small>Tersimpan</small></button><button data-page="ibadah">'+dashboardIcon('mosque')+'<span class="tile-title">Ruang Ibadah</span><small>Jadwal Sholat</small></button><button data-page="ibadah" data-tool="tasbih">'+dashboardIcon('tasbih')+'<span class="tile-title">Tasbih</span><small>Tasbih Digital</small></button></div>';
}
function juzListMarkup(){return Array.from({length:30},(_,i)=>'<button class="surah" data-juz="'+(i+1)+'"><span class="number">'+(i+1)+'</span><span><b>Juz '+(i+1)+'</b><small>Buka bagian juz '+(i+1)+'</small></span><strong>جزء</strong></button>').join('');}
function quran(){
 const list=S.surahs.filter(x=>(x.name+' '+x.englishName+' '+x.number).toLowerCase().includes(S.search.toLowerCase()));
 const juzMode=S.quranList==='juz';
 return '<div class="heading"><label>MUSHAF DIGITAL</label><h1>Al-Qur’an</h1><p>Jelajahi 114 surah dan 30 juz.</p></div><div class="search">⌕ <input id="search" placeholder="Cari nama surah..." value="'+esc(S.search)+'"></div><div class="panel ayah-search-panel"><b>Cari ayat dalam terjemahan</b><p>Masukkan kata atau kalimat bahasa Indonesia.</p><div class="ayah-search-row"><input id="ayah-search" placeholder="Contoh: sesungguhnya Allah..." value="'+esc(S.searchAyahQuery)+'"><button data-search-ayah>⌕ Cari</button></div></div><div id="ayah-search-results">'+(S.searchLoading?'<p class="empty">Mencari ayat...</p>':S.searchResults.length?S.searchResults.map(searchResultCard).join(''):'')+'</div><div class="switch"><button class="'+(!juzMode?'selected':'')+'" data-list="surah">Daftar Surah</button><button class="'+(juzMode?'selected':'')+'" data-list="juz">Daftar Juz</button></div><div id="list">'+(S.loading?'<p class="empty">Memuat daftar surah...</p>':(juzMode?juzListMarkup():(list.map(card).join('')||'<p class="empty">Surah tidak ditemukan.</p>')))+'</div>';
}
function searchResultCard(m){return '<button class="search-result" data-open="'+m.surah.number+'" data-ayah="'+m.numberInSurah+'"><span><b>'+esc(m.surah.name)+' · Ayat '+m.numberInSurah+'</b><small>'+esc(m.text)+'</small></span>›</button>';}
function card(s){const makki=s.revelationType==='Meccan';const category=makki?'Makkiyah':'Madaniyah';const place=makki?'Makkah':'Madinah';const meaning=SURAH_MEANINGS[s.number]||s.englishNameTranslation||s.englishName;return '<button class="surah" data-open="'+s.number+'"><span class="number">'+s.number+'</span><span><b>'+esc(s.englishName)+'</b><small>'+category+' · Turun di '+place+' · '+s.numberOfAyahs+' ayat</small><small class="surah-meaning">Arti nama: '+esc(meaning)+'</small></span><strong>'+esc(s.name)+'</strong></button>';}
function detail(){
 if(!S.surah)return '<p class="empty">Memuat ayat...</p>';
 const a=S.surah[0],t=S.surah[1],audio=S.surah[2];
 const isJuz=S.detailType==='juz';
 return '<button class="back" data-detail-back>‹ Kembali ke daftar</button><section class="surah-hero"><label>'+(isJuz?'AL-QUR’AN · JUZ':'SURAH '+a.number)+'</label><h1>'+esc(S.detailName||a.name)+'</h1><p>'+a.numberOfAyahs+' Ayat</p></section>'+(isJuz?'':'<div class="word-toggle-row"><span>Terjemahan per kata</span><button class="read-mark" data-toggle-words>'+(S.showWordTranslation?'Sembunyikan arti':'Tampilkan arti')+'</button></div>')+a.ayahs.map((v,i)=>{const surahNumber=v.surah?.number||a.number;const surahName=v.surah?.name||a.name;const saved=S.bookmarks.some(b=>b.surah===surahNumber&&b.ayah===v.numberInSurah);const surahTag=isJuz&&i>0&&a.ayahs[i-1].surah?.number!==surahNumber?'<small class="ayah-surah">'+esc(surahName)+'</small>':'';return '<article class="ayah" id="ayah-'+surahNumber+'-'+v.numberInSurah+'">'+surahTag+'<div class="ayah-top"><span class="number">'+v.numberInSurah+'</span><div class="ayah-actions">'+(audio?.ayahs?.[i]?.audio?'<button class="audio-play" data-audio="'+esc(audio.ayahs[i].audio)+'"'+(v.numberInSurah===1&&surahNumber!==1&&surahNumber!==9&&audio.bismillahAudio?' data-bismillah="'+esc(audio.bismillahAudio)+'"':'')+'>▶ Dengarkan</button>':'')+'<button class="read-mark" data-tafsir="'+surahNumber+':'+v.numberInSurah+'">Tafsir</button>'+'<button class="read-mark" data-progress="'+surahNumber+':'+v.numberInSurah+'" data-global="'+v.number+'" data-juz="'+v.juz+'" data-page="'+v.page+'" data-name="'+esc(surahName)+'">Tandai dibaca</button><button class="read-mark" data-share-quote="'+esc(v.text+' — '+(t.ayahs[i]?.text||''))+'" data-share-source="QS. '+esc(surahName)+' : '+v.numberInSurah+'">Bagikan</button><button class="heart '+(saved?'saved':'')+'" data-save="'+surahNumber+':'+v.numberInSurah+'" data-name="'+esc(surahName)+'" data-ar="'+esc(v.text)+'" data-tr="'+esc(t.ayahs[i]?.text||'')+'">'+(saved?'♥':'♡')+'</button></div></div><div class="arabic">'+(S.showWordTranslation&&!isJuz?wordTranslationMarkup(surahNumber,v.numberInSurah,v.text):v.text)+'</div><p>'+esc(t.ayahs[i]?.text||'')+'</p><div class="tafsir-content" hidden></div></article>';}).join('');
}
function renderDuaList(query=''){
 const filtered=dailyDuas.filter(d=>(d.title+' '+d.meaning+' '+d.source).toLowerCase().includes(query.toLowerCase()));
 return '<div class="dua-search"><input id="dua-search" placeholder="Cari doa harian..." value="'+esc(query)+'"></div><div class="dua-count">'+filtered.length+' dari '+dailyDuas.length+' doa</div><div class="dua-list">'+(filtered.map((d,i)=>'<article class="dua-card"><div class="dua-card-top"><span class="number">'+(dailyDuas.indexOf(d)+1)+'</span><b>'+esc(d.title)+'</b><button class="read-mark" data-share-quote="'+esc(d.arabic)+'" data-share-source="'+esc(d.title+' · '+d.source)+'">Bagikan</button></div><div class="arabic dua-arabic">'+d.arabic+'</div><p class="dua-latin">'+esc(d.latin)+'</p><p class="dua-meaning">'+esc(d.meaning)+'</p><small class="dua-source">Sumber: '+esc(d.source)+'</small></article>').join('')||'<p class="empty">Doa tidak ditemukan.</p>')+'</div>';
}
function renderEquranDuaResults(){
 const filtered=equranDuas.filter(d=>(doaGroup==='Semua'||d.grup===doaGroup)&&[d.nama,d.grup,d.idn,d.tr,...(d.tag||[])].join(' ').toLowerCase().includes(doaQuery.toLowerCase()));
 return '<div class="dua-count">'+filtered.length+' dari '+equranDuas.length+' doa dan dzikir</div><div class="dua-list">'+(filtered.map(d=>'<button class="equran-doa-item" data-doa-detail="'+Number(d.id)+'"><span class="equran-doa-item-copy"><b>'+esc(d.nama||'Doa')+'</b><small>'+esc(d.grup||'Doa & Dzikir')+'</small></span><span class="equran-doa-item-arrow">›</span></button>').join('')||'<p class="empty">Doa tidak ditemukan.</p>')+'</div>';
}
function renderEquranDuaList(){
 const groups=['Semua',...new Set(equranDuas.map(d=>d.grup).filter(Boolean))];
 const filtered=equranDuas.filter(d=>(doaGroup==='Semua'||d.grup===doaGroup)&&[d.nama,d.grup,d.idn,d.tr,...(d.tag||[])].join(' ').toLowerCase().includes(doaQuery.toLowerCase()));
 return '<div class="equran-doa-search"><input id="equran-doa-search" placeholder="Cari nama doa atau tag..." value="'+esc(doaQuery)+'"></div><div class="equran-doa-groups">'+groups.map(g=>'<button class="equran-doa-group '+(doaGroup===g?'selected':'')+'" data-doa-group="'+esc(g)+'">'+esc(g)+'</button>').join('')+'</div><div id="equran-doa-results">'+renderEquranDuaResults()+'</div>';
}
function renderEquranDuaDetail(d){
 return '<button class="back equran-doa-back" data-doa-back-list>‹ Kembali ke daftar doa</button><article class="dua-card equran-doa-detail"><label>'+esc(d.grup||'DOA & DZIKIR')+'</label><h2>'+esc(d.nama||'Doa')+'</h2><div class="arabic dua-arabic">'+esc(d.ar||'')+'</div><p class="dua-latin">'+esc(d.tr||'')+'</p><p class="dua-meaning">'+esc(d.idn||'')+'</p>'+(d.tentang?'<div class="equran-doa-about"><b>Keterangan &amp; Sumber</b><p>'+esc(d.tentang)+'</p></div>':'')+'<div class="equran-doa-tags">'+(d.tag||[]).map(t=>'<span>#'+esc(t)+'</span>').join(' ')+'</div></article>';
}
async function loadEquranDuas(force=false){
 const box=document.querySelector('#equran-doa-content');if(!box)return;
 if(equranDuas.length&&!force){box.innerHTML=renderEquranDuaList();return;}
 if(doaLoading)return;
 doaLoading=true;box.innerHTML='<p class="empty">Memuat daftar doa dan dzikir...</p>';
 try{
  const response=await fetch('https://equran.id/api/doa');
  if(!response.ok)throw new Error('Server doa tidak dapat dihubungi ('+response.status+').');
  const payload=await response.json();
  if(payload.status!=='success'||!Array.isArray(payload.data))throw new Error('Format data doa dari eQuran tidak sesuai.');
  equranDuas=payload.data;doaGroup='Semua';doaQuery='';doaSelected=null;
  box.innerHTML=renderEquranDuaList();
 }catch(error){
  box.innerHTML='<p class="empty">'+esc(error.message||'Gagal memuat daftar doa.')+'</p><button class="gold-button" data-doa-retry>Coba Lagi</button>';
 }finally{doaLoading=false;}
}
async function openEquranDua(id){
 const box=document.querySelector('#equran-doa-content');if(!box)return;
 doaSelected=Number(id);box.innerHTML='<p class="empty">Memuat detail doa...</p>';
 try{
  const response=await fetch('https://equran.id/api/doa/'+encodeURIComponent(doaSelected));
  if(!response.ok)throw new Error('Detail doa tidak dapat dimuat ('+response.status+').');
  const payload=await response.json();
  if(payload.status!=='success'||!payload.data)throw new Error('Data detail doa tidak ditemukan.');
  box.innerHTML=renderEquranDuaDetail(payload.data);
 }catch(error){
  box.innerHTML='<button class="back" data-doa-back-list>‹ Kembali ke daftar doa</button><p class="empty">'+esc(error.message||'Gagal memuat detail doa.')+'</p><button class="gold-button" data-doa-detail="'+doaSelected+'">Coba Lagi</button>';
 }
}
function prayerMarkup(){
 const saved=prayerLocation?'<small class="prayer-location">Lokasi terakhir: '+esc(prayerLocation.label||'Lokasi tersimpan')+'</small>':'';
 return '<div class="panel tool prayer-tool"><label>WAKTU IBADAH</label><h2>Jadwal Sholat</h2><p>Jadwal harian berdasarkan lokasi perangkat, metode Kemenag RI, dan Ashar Syafi’i.</p><div class="prayer-date" id="prayer-date">Memuat tanggal…</div><div class="prayer-next"><small>WAKTU SHOLAT BERIKUTNYA</small><b id="prayer-next-name">—</b><strong id="prayer-countdown">--:--:--</strong></div><div class="prayer-grid prayer-times" id="prayer-times"><div class="prayer-empty">Tekan tombol untuk mengambil jadwal sholat.</div></div><button class="gold-button" id="locate">⌖ Gunakan lokasi GPS</button>'+saved+'<button class="prayer-settings-entry" data-tool="prayer-settings"><span class="prayer-settings-icon">♢</span><span><b>Pengingat Sholat</b><small>Atur notifikasi, waktu pengingat, dan suara adzan</small></span><strong>Atur ›</strong></button><div id="result" class="prayer-result"></div></div>';
}
function prayerSettingsMarkup(){
 return '<div class="panel tool prayer-settings-page"><label>PREFERENSI PENGINGAT</label><h2>Pengingat Sholat</h2><p>Atur pengingat secara terpisah untuk setiap waktu sholat.</p><div class="reminder-test-actions"><button class="gold-button" data-prayer-test="adhan">Tes Adzan Lengkap</button><button class="reset" data-prayer-test="fajr">Tes Adzan Subuh</button><button class="reset" data-prayer-stop>Hentikan Suara</button></div>'+['Subuh','Zuhur','Ashar','Magrib','Isya'].map(n=>{const v=prayerSettings[n]||{enabled:true,lead:'0',sound:n==='Subuh'?'fajr':'adhan'};return '<div class="reminder-row"><div class="reminder-top"><b>'+n+'</b><label class="reminder-switch"><input type="checkbox" data-prayer-enabled="'+n+'" '+(v.enabled?'checked':'')+'><span></span></label></div><div class="reminder-controls"><div class="reminder-picker-field"><label>Waktu pengingat</label><button class="native-setting-button prayer-native-picker" data-prayer-picker="lead" data-prayer-name="'+n+'"><span class="picker-value">'+({0:'Tepat waktu sholat',5:'5 menit sebelumnya',10:'10 menit sebelumnya',15:'15 menit sebelumnya',30:'30 menit sebelumnya'}[v.lead]||'Tepat waktu sholat')+'</span><span>›</span></button></div><div class="reminder-picker-field"><label>Suara adzan</label><button class="native-setting-button prayer-native-picker" data-prayer-picker="sound" data-prayer-name="'+n+'"><span class="picker-value">'+({adhan:'Adzan lengkap',fajr:'Adzan Subuh',short:'Notifikasi pendek',silent:'Senyap'}[v.sound]||'Adzan lengkap')+'</span><span>›</span></button></div></div></div>';}).join('')+'<button class="reset" data-prayer-exact-settings="true">Aktifkan izin Alarm &amp; pengingat</button><small class="reminder-footnote">Pengingat Android dijadwalkan setelah izin notifikasi dan alarm diberikan. Pemutaran adzan memerlukan berkas audio res/raw/adhan.mp3 dan adhan_fajr.mp3. Notifikasi pendek dan senyap tidak memerlukan berkas audio.</small></div>';
}
function renderPrayerSchedule(){
 const out=document.querySelector('#prayer-times');if(!out||!prayerSchedule)return;
 const t=prayerSchedule.timings;
 const items=[['Subuh',t.Fajr],['Zuhur',t.Dhuhr],['Ashar',t.Asr],['Magrib',t.Maghrib],['Isya',t.Isha]];
 out.innerHTML=items.map(x=>'<div><small>'+x[0]+'</small><b>'+esc(String(x[1]).slice(0,5))+'</b></div>').join('');
 const date=document.querySelector('#prayer-date');if(date)date.textContent=(prayerSchedule.date?.hijri?.weekday?.ar||'')+' · '+(prayerSchedule.date?.readable||'')+' · '+(prayerSchedule.date?.hijri?.date||'')+' H';
 updatePrayerCountdown();
 syncPrayerReminders();
 if(prayerCountdownTimer)clearInterval(prayerCountdownTimer);
 prayerCountdownTimer=setInterval(updatePrayerCountdown,1000);
}
async function syncPrayerReminders({force=false}={}){
 const plugin=window.Capacitor?.Plugins?.PrayerReminder;
 const location=prayerLocation||JSON.parse(localStorage.getItem('quran-prayer-location')||'null');
 if(!plugin||!location?.latitude||!location?.longitude)return;
 const last=Number(localStorage.getItem('quran-prayer-alarms-synced-at')||0);
 if(!force&&Date.now()-last<12*60*60*1000)return;
 const map={Subuh:'Fajr',Zuhur:'Dhuhr',Ashar:'Asr',Magrib:'Maghrib',Isya:'Isha'};
 const events=[];
 const now=new Date();
 try{
  for(let offset=0;offset<3;offset++){
   const monthDate=new Date(now.getFullYear(),now.getMonth()+offset,1);
   const year=monthDate.getFullYear(),month=monthDate.getMonth()+1;
   const url='https://api.aladhan.com/v1/calendar/'+year+'/'+month+'?latitude='+location.latitude+'&longitude='+location.longitude+'&method=20&school=0';
   const response=await fetch(url);
   if(!response.ok)throw Error('Kalender waktu sholat tidak dapat diunduh.');
   const json=await response.json();
   if(json.code!==200||!Array.isArray(json.data))throw Error('Kalender waktu sholat tidak tersedia.');
   for(const day of json.data){
    const dateParts=String(day.date?.gregorian?.date||'').split('-');
    if(dateParts.length!==3)continue;
    const [dd,mm,yyyy]=dateParts;
    for(const [name,key] of Object.entries(map)){
     const setting=prayerSettings[name]||{enabled:true,lead:'0',sound:name==='Subuh'?'fajr':'adhan'};
     if(!setting.enabled)continue;
     const timeParts=String(day.timings?.[key]||'').match(/^(\d{1,2}):(\d{2})/);
     if(!timeParts)continue;
     const alarmDate=new Date(Number(yyyy),Number(mm)-1,Number(dd),Number(timeParts[1]),Number(timeParts[2]),0,0);
     alarmDate.setMinutes(alarmDate.getMinutes()-Number(setting.lead||0));
     if(alarmDate.getTime()<=Date.now())continue;
     const dateKey=yyyy+'-'+mm.padStart(2,'0')+'-'+dd.padStart(2,'0');
     events.push({id:dateKey+'-'+name,name,at:alarmDate.getTime(),sound:setting.sound||'short',group:'prayer',enabled:true});
    }
   }
  }
  const result=await plugin.schedule({events});
  localStorage.setItem('quran-prayer-alarms-synced-at',String(Date.now()));
  prayerAlarmSyncAt=Date.now();
  const note=document.querySelector('.reminder-footnote');
  if(note)note.textContent=result.exactAlarmAllowed?'Alarm sholat untuk sekitar 3 bulan ke depan sudah dijadwalkan di Android.':'Alarm tersimpan, tetapi izin Alarm & pengingat tepat waktu perlu diaktifkan di pengaturan Android.';
 }catch(error){
  console.warn('Pengingat sholat belum dapat dijadwalkan:',error);
  const note=document.querySelector('.reminder-footnote');
  if(note)note.textContent='Jadwal alarm belum berhasil diperbarui. Periksa koneksi internet dan izin alarm Android.';
 }
}
function getNextPrayerInfo(){
 const t=prayerSchedule?.timings;if(!t)return null;
 const now=new Date(),names=[['Subuh',t.Fajr],['Zuhur',t.Dhuhr],['Ashar',t.Asr],['Maghrib',t.Maghrib],['Isya',t.Isha]];
 for(const [name,value] of names){const match=String(value||'').match(/^(\d{1,2}):(\d{2})/);if(!match)continue;const date=new Date();date.setHours(Number(match[1]),Number(match[2]),0,0);if(date>now)return{name,time:match[1].padStart(2,'0')+':'+match[2],date};}
 const fajr=String(t.Fajr||'').match(/^(\d{1,2}):(\d{2})/);if(!fajr)return null;
 const date=new Date();date.setDate(date.getDate()+1);date.setHours(Number(fajr[1]),Number(fajr[2]),0,0);
 return{name:'Subuh',time:fajr[1].padStart(2,'0')+':'+fajr[2],date};
}
function updatePrayerCountdown(){
 const next=getNextPrayerInfo();
 const n=document.querySelector('#prayer-next-name'),c=document.querySelector('#prayer-countdown');
 const dashboardName=document.querySelector('#dashboard-next-name'),dashboardTime=document.querySelector('#dashboard-next-time'),dashboardCountdown=document.querySelector('#dashboard-prayer-countdown');
 if(!next){if(dashboardName)dashboardName.textContent='—';if(dashboardTime)dashboardTime.textContent='--:--';if(dashboardCountdown)dashboardCountdown.textContent='--:--:--';if(n)n.textContent='—';if(c)c.textContent='--:--:--';return;}
 const now=new Date(),diff=Math.max(0,Math.floor((next.date-now)/1000)),h=String(Math.floor(diff/3600)).padStart(2,'0'),m=String(Math.floor(diff%3600/60)).padStart(2,'0'),sec=String(diff%60).padStart(2,'0'),countdown=h+':'+m+':'+sec;
 if(n)n.textContent=next.name;if(c)c.textContent=countdown;
 if(dashboardName)dashboardName.textContent=next.name;
 if(dashboardTime)dashboardTime.textContent=next.time;
 if(dashboardCountdown)dashboardCountdown.textContent=countdown;
 const prayerTabs=document.querySelectorAll('.dashboard-prayer-times>div');const prayerNames=['Subuh','Zuhur','Ashar','Maghrib','Isya'];prayerTabs.forEach((tab,index)=>tab.classList.toggle('active',prayerNames[index]===next.name));
}
function wordTranslationMarkup(surahNumber,ayahNumber,fallback){
 const words=S.wordTranslations[surahNumber+':'+ayahNumber];
 if(!words?.length)return fallback;
 return '<div class="word-by-word">'+words.filter(w=>w.char_type_name==='word').map(w=>'<span class="word-item"><span class="word-arabic">'+esc(w.text_uthmani||'')+'</span><small>'+esc(w.translation?.text||'')+'</small></span>').join('')+'</div>';
}
function bookmarks(){
 return '<div class="heading"><label>KOLEKSI PRIBADI</label><h1>Ayat tersimpan</h1><p>Ayat pilihan yang ingin dibaca kembali.</p></div>'+(S.bookmarks.length?S.bookmarks.map(b=>'<button class="saved" data-open="'+b.surah+'" data-ayah="'+b.ayah+'"><b class="saved-icon">'+iconSvg('heart')+'</b><span><strong>'+esc(b.name)+' · Ayat '+b.ayah+'</strong><small>'+esc(b.translation)+'</small></span>›</button>').join(''):'<div class="panel empty">♡<br><b>Belum ada ayat tersimpan</b><p>Tekan ikon hati pada ayat untuk menyimpannya.</p></div>');
}
function ibadah(){
 let mutabaah={};try{mutabaah=JSON.parse(localStorage.getItem('quran-mutabaah')||'{}');}catch(error){}
 const khatam=Math.round(Math.min(30,Math.max(0,Number(mutabaah.totalJuz)||0))/30*100);
 const hijriToday=new Intl.DateTimeFormat('id-ID-u-ca-islamic-umalqura',{day:'numeric',month:'long'}).format(new Date());
 return '<div class="heading ibadah-heading"><label>TEMAN IBADAH</label><h1>Ruang Ibadah</h1></div><div class="feature-list ibadah-grid"><button data-tool="prayer"><span class="feature-icon">'+iconSvg('clock')+'</span><span><b>Jadwal Salat</b><small>Waktu salat & hitung mundur</small></span><strong>›</strong></button><button data-tool="qibla"><span class="feature-icon">'+iconSvg('compass')+'</span><span><b>Arah Kiblat</b><small>Kompas menuju Ka’bah</small></span><strong>›</strong></button><button data-tool="tasbih"><span class="feature-icon">'+iconSvg('tasbih')+'</span><span><b>Tasbih Digital</b><small>Tasbih Digital</small></span><strong>›</strong></button><button data-tool="duas"><span class="feature-icon">'+iconSvg('heart')+'</span><span><b>Doa Harian</b><small>25 doa sehari-hari</small></span><strong>›</strong></button><button data-tool="asma"><span class="feature-icon">'+iconSvg('star')+'</span><span><b>Asmaul Husna</b><small>99 nama-nama Allah</small></span><strong>›</strong></button><button data-tool="tracker"><span class="feature-icon">▤</span><span><b>Tracker Ibadah</b><small>Target khatam: '+khatam+'% selesai</small></span><strong>›</strong></button><button data-tool="adhkar"><span class="feature-icon">☼</span><span><b>Dzikir Pagi & Petang</b><small>Al-Ma’tsurat Kubra & Sughra</small></span><strong>›</strong></button><button data-tool="zakat"><span class="feature-icon">⚖</span><span><b>Kalkulator Zakat</b><small>Hitung kewajiban zakat</small></span><strong>›</strong></button><button data-tool="hijri"><span class="feature-icon">☾</span><span><b>Kalender Hijriah</b><small>'+esc(hijriToday)+' · puasa sunnah</small></span><strong>›</strong></button><button data-tool="inspiration"><span class="feature-icon">✧</span><span><b>Inspirasi Ayat</b><small>Buat kartu untuk dibagikan</small></span><strong>›</strong></button></div><div id="tool"></div>';
}
function getWibDateKey(){const wib=new Date(Date.now()+7*60*60*1000);return wib.getUTCFullYear()+'-'+String(wib.getUTCMonth()+1).padStart(2,'0')+'-'+String(wib.getUTCDate()).padStart(2,'0');}
function getDailyVerseIndex(dateKey){const [year,month,day]=dateKey.split('-').map(Number);const current=Date.UTC(year,month-1,day);const anchor=Date.UTC(2026,0,1);return Math.floor((current-anchor)/86400000);}
async function loadDailyVerse(force=false){
 const dateKey=getWibDateKey();
 if(!force&&S.dailyVerseDay===dateKey&&S.dailyVerses?.length)return;
 if(S.dailyVerseLoading)return;
 const cacheKey='quran-daily-verse-v3';
 if(!force){try{const cached=JSON.parse(localStorage.getItem(cacheKey)||'null');if(cached?.date===dateKey&&cached.version===3&&Array.isArray(cached.verses)&&cached.verses.length===3){S.dailyVerses=cached.verses;S.dailyVerse=S.dailyVerses[0];S.dailyVerseDay=dateKey;render();return;}}catch(error){console.warn('Cache ayat harian tidak dapat dibaca:',error);}}
 S.dailyVerse=null;S.dailyVerses=[];S.dailyVerseDay='';S.dailyVerseLoading=true;S.dailyVerseError=false;if(S.page==='home')render();
 try{
  const dayIndex=((getDailyVerseIndex(dateKey)%6236)+6236)%6236;
  const candidateNumbers=Array.from({length:18},(_,i)=>((dayIndex+i*347)%6236)+1);
  const results=await Promise.all(candidateNumbers.map(async number=>{
   try{
    const editions=await getAyah(number),ar=editions?.[0],id=editions?.[1];
    if(!ar?.text||!id?.text)return null;
    const arabicLength=Array.from(ar.text.replace(/[۞۩ـ\s]/g,'')).length;
    const translationLength=Array.from(id.text.trim()).length;
    return{date:dateKey,arabic:ar.text,translation:id.text.trim(),surah:ar.surah?.englishName||ar.surah?.name||'Surah '+ar.surah?.number,ayah:ar.numberInSurah,surahNumber:ar.surah?.number,globalNumber:ar.number,arabicLength,translationLength};
   }catch(error){console.warn('Kandidat ayat tidak dapat dimuat:',number,error);return null;}
  }));
  const valid=results.filter(Boolean),selected=[];
  for(const limits of [{arabic:105,translation:210},{arabic:145,translation:270}]){
   for(const verse of valid){
    if(selected.length>=3)break;
    if(verse.arabicLength<=limits.arabic&&verse.translationLength<=limits.translation&&!selected.some(item=>item.surahNumber===verse.surahNumber))selected.push(verse);
   }
   if(selected.length>=3)break;
  }
  if(selected.length<3)throw new Error('Belum cukup ayat pendek yang berhasil dimuat. Silakan coba lagi.');
  const clean=selected.map(({arabicLength,translationLength,...verse})=>verse);
  S.dailyVerses=clean;S.dailyVerse=clean[0];S.dailyVerseDay=dateKey;localStorage.setItem(cacheKey,JSON.stringify({version:3,date:dateKey,verses:clean}));
 }catch(error){console.error('Gagal memuat ayat harian:',error);S.dailyVerseError=true;}
 finally{S.dailyVerseLoading=false;if(S.page==='home')render();}
}
async function load(){
 if(S.surahs.length)return;S.loading=true;render();
 try{S.surahs=await getSurahs();if(S.last){const lastSurah=S.surahs.find(x=>x.number===Number(S.last.number));if(lastSurah?.englishName){S.last.name=lastSurah.englishName;localStorage.setItem('quran-last-read',JSON.stringify(S.last));}}}catch(e){toast(e.message);}
 S.loading=false;render();
}
async function openSurah(n,ayah=1){
 S.page='detail';S.detailType='surah';S.detailName='';S.surah=null;render();
 try{S.surah=await getSurah(n);S.wordTranslations={};S.showWordTranslation=false;try{S.wordTranslations=await getSurahWordTranslations(n);}catch(wordError){console.warn('Terjemahan per kata tidak tersedia:',wordError);}try{S.surah.push(await getSurahAudio(n,S.reciter));}catch(audioError){console.warn('Audio murottal tidak tersedia:',audioError);}const info=S.surahs.find(x=>x.number===Number(n));S.last={number:Number(n),name:info?.englishName||info?.name||S.surah[0].name,ayah:Number(ayah)||1};localStorage.setItem('quran-last-read',JSON.stringify(S.last));}
 catch(e){toast(e.message);S.page='quran';}
 render();window.scrollTo(0,0);
 if(S.surah){const target=document.getElementById('ayah-'+Number(n)+'-'+(Number(ayah)||1));if(target)target.scrollIntoView({behavior:'smooth',block:'center'});}
}
function toast(msg){const el=document.createElement('div');el.className='toast';el.textContent=msg;document.body.append(el);setTimeout(()=>el.remove(),3000);}
async function position(){const permission=await Geolocation.checkPermissions();if(permission.location!=='granted'){const requested=await Geolocation.requestPermissions();if(requested.location!=='granted')throw Error('Izin lokasi belum diberikan.');}const result=await Geolocation.getCurrentPosition({enableHighAccuracy:true,timeout:15000});return result.coords;}
async function resolvePrayerLocation(coords){
 const previous=prayerLocation||{};
 prayerLocation={...previous,latitude:coords.latitude,longitude:coords.longitude,label:previous.label||coords.latitude.toFixed(3)+', '+coords.longitude.toFixed(3)};
 localStorage.setItem('quran-prayer-location',JSON.stringify(prayerLocation));
 const node=document.querySelector('#dashboard-location-name');
 if(node)node.textContent='⌖ '+(prayerLocation.city||'Mendeteksi lokasi…');
 const cacheFresh=previous.city&&previous.geocodedAt&&Date.now()-previous.geocodedAt<30*24*60*60*1000&&Math.abs(Number(previous.latitude)-coords.latitude)<0.02&&Math.abs(Number(previous.longitude)-coords.longitude)<0.02;
 if(cacheFresh)return;
 try{
  const url='https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat='+encodeURIComponent(coords.latitude)+'&lon='+encodeURIComponent(coords.longitude)+'&zoom=10&addressdetails=1&accept-language=id';
  const response=await fetch(url,{headers:{'Accept':'application/json'}});
  if(!response.ok)throw Error('Layanan nama lokasi tidak tersedia.');
  const data=await response.json(),a=data.address||{};
  let city=a.city_district||a.municipality||a.city||a.county||a.town||a.state_district||a.state||'';
  city=String(city).replace(/^Kota Administrasi\\s+/i,'').replace(/^Kabupaten Administrasi\\s+/i,'').trim();
  if(!city)throw Error('Nama wilayah tidak ditemukan.');
  prayerLocation={...prayerLocation,city,label:city,geocodedAt:Date.now()};
  localStorage.setItem('quran-prayer-location',JSON.stringify(prayerLocation));
  const locationNode=document.querySelector('#dashboard-location-name');
  if(locationNode)locationNode.textContent='⌖ '+city;
 }catch(error){console.warn('Nama lokasi belum dapat ditentukan:',error);}
}
function savePrayerSchedule(data){prayerSchedule=data;localStorage.setItem('quran-prayer-schedule',JSON.stringify(data));localStorage.setItem('quran-prayer-schedule-saved-at',String(Date.now()));}
async function fetchPrayerSchedule(coords,{silent=false}={}){const url='https://api.aladhan.com/v1/timings?latitude='+coords.latitude+'&longitude='+coords.longitude+'&method=20&school=0';const response=await fetch(url);if(!response.ok)throw Error('Tidak dapat terhubung ke layanan jadwal sholat.');const json=await response.json();if(json.code!==200||!json.data?.timings)throw Error('Data jadwal sholat tidak tersedia.');savePrayerSchedule(json.data);await syncPrayerReminders({force:true});if(!silent)toast('Jadwal sholat dan alarm beberapa bulan ke depan berhasil diperbarui.');if(S.page==='ibadah'&&S.ibadahTool==='prayer')renderPrayerSchedule();return json.data;}
let prayerOnboardingLayer=null;
let prayerOnboardingLocationGranted=false;
let prayerOnboardingWaitingForExactAlarm=false;
let prayerOnboardingLegacyOnly=false;
async function finishPrayerOnboarding(){
 localStorage.setItem('quran-first-permissions-done','1');
 if(prayerOnboardingLayer){prayerOnboardingLayer.remove();prayerOnboardingLayer=null;}
 prayerOnboardingWaitingForExactAlarm=false;
 if(prayerOnboardingLegacyOnly){localStorage.setItem('quran-exact-alarm-onboarding-v1','1');prayerOnboardingLegacyOnly=false;return;}
 if(prayerOnboardingLocationGranted){
  try{const coords=await position();await resolvePrayerLocation(coords);await fetchPrayerSchedule(coords,{silent:true});toast('Pengaturan awal selesai. Jadwal dan alarm sholat berhasil disiapkan.');}
  catch(error){toast(error.message||'Jadwal sholat belum dapat dimuat.');}
 }else toast('Izin lokasi belum diberikan. Anda dapat mengaktifkannya nanti dari Jadwal Sholat.');
}
async function showExactAlarmStep(){
 if(!prayerOnboardingLayer)return;
 const plugin=window.Capacitor?.Plugins?.PrayerReminder;
 if(!plugin){await finishPrayerOnboarding();return;}
 let allowed=false;
 try{const result=await plugin.checkExactAlarmPermission();allowed=!!result?.allowed;}catch(error){console.warn('Pemeriksaan izin alarm:',error);}
 if(allowed){await finishPrayerOnboarding();return;}
 prayerOnboardingLayer.querySelector('.permission-dialog').innerHTML='<div class="permission-symbol">◷</div><label>PENGATURAN PENTING</label><h2>Aktifkan Alarm &amp; pengingat</h2><p>Agar azan dan pengingat sholat dapat dijadwalkan tepat waktu, Android memerlukan izin khusus ini. Izin ini berbeda dari izin notifikasi.</p><div class="permission-benefit"><span>◷</span><div><b>Alarm &amp; pengingat</b><small>Izinkan Quran Premium menjadwalkan alarm sholat</small></div></div><button class="gold-button" data-exact-alarm-open>Aktifkan Sekarang</button><button class="reset" data-permission-later>Nanti saja</button>';
 prayerOnboardingLayer.querySelector('[data-exact-alarm-open]').addEventListener('click',async()=>{try{prayerOnboardingWaitingForExactAlarm=true;await plugin.openExactAlarmSettings();}catch(error){prayerOnboardingWaitingForExactAlarm=false;toast('Pengaturan Alarm & pengingat tidak dapat dibuka.');console.error(error);}});
 prayerOnboardingLayer.querySelector('[data-permission-later]').addEventListener('click',async()=>{await finishPrayerOnboarding();});
}
function showPermissionOnboarding(){
 if(localStorage.getItem('quran-first-permissions-done')==='1'){
  if(localStorage.getItem('quran-exact-alarm-onboarding-v1')==='1')return;
  const plugin=window.Capacitor?.Plugins?.PrayerReminder;
  if(!plugin)return;
  plugin.checkExactAlarmPermission().then(result=>{
   if(result?.allowed){localStorage.setItem('quran-exact-alarm-onboarding-v1','1');return;}
   prayerOnboardingLegacyOnly=true;
   const layer=document.createElement('div');prayerOnboardingLayer=layer;layer.className='permission-onboarding';
   layer.innerHTML='<div class="permission-dialog"><div class="permission-symbol">◷</div><label>PEMBARUAN PENTING</label><h2>Aktifkan Alarm &amp; pengingat</h2><p>Agar azan dan pengingat sholat dapat dijadwalkan tepat waktu, Android memerlukan izin khusus ini. Izin ini berbeda dari izin notifikasi.</p><div class="permission-benefit"><span>◷</span><div><b>Alarm &amp; pengingat</b><small>Izinkan Quran Premium menjadwalkan alarm sholat</small></div></div><button class="gold-button" data-exact-alarm-open>Aktifkan Sekarang</button><button class="reset" data-permission-later>Nanti saja</button></div>';
   document.body.append(layer);
   layer.querySelector('[data-exact-alarm-open]').addEventListener('click',async()=>{try{prayerOnboardingWaitingForExactAlarm=true;await plugin.openExactAlarmSettings();}catch(error){prayerOnboardingWaitingForExactAlarm=false;toast('Pengaturan Alarm & pengingat tidak dapat dibuka.');console.error(error);}});
   layer.querySelector('[data-permission-later]').addEventListener('click',async()=>{await finishPrayerOnboarding();});
  }).catch(error=>console.warn('Pemeriksaan izin alarm saat pembaruan:',error));
  return;
 }
 const layer=document.createElement('div');prayerOnboardingLayer=layer;layer.className='permission-onboarding';
 layer.innerHTML='<div class="permission-dialog"><div class="permission-symbol">۞</div><label>PENGATURAN AWAL</label><h2>Aktifkan layanan ibadah</h2><p>Berikan izin yang diperlukan agar jadwal sholat, notifikasi, dan alarm azan dapat bekerja dengan baik.</p><div class="permission-benefit"><span>⌖</span><div><b>Lokasi perangkat</b><small>Menentukan waktu sholat setempat</small></div></div><div class="permission-benefit"><span>♧</span><div><b>Notifikasi</b><small>Mengirim pengingat waktu sholat</small></div></div><div class="permission-benefit"><span>◷</span><div><b>Alarm &amp; pengingat</b><small>Menjadwalkan azan tepat waktu melalui pengaturan Android</small></div></div><button class="gold-button" data-permission-start>Mulai pengaturan</button><button class="reset" data-permission-later>Nanti saja</button></div>';
 document.body.append(layer);
 layer.querySelector('[data-permission-later]').addEventListener('click',async()=>{prayerOnboardingLocationGranted=false;await finishPrayerOnboarding();});
 layer.querySelector('[data-permission-start]').addEventListener('click',async()=>{const action=layer.querySelector('[data-permission-start]');action.disabled=true;action.textContent='Meminta izin…';try{let status=await Geolocation.checkPermissions();if(status.location!=='granted')status=await Geolocation.requestPermissions();prayerOnboardingLocationGranted=status.location==='granted';}catch(error){console.warn('Izin lokasi:',error);}try{const reminder=window.Capacitor?.Plugins?.PrayerReminder;if(reminder)await reminder.requestNotificationPermission();}catch(error){console.warn('Izin notifikasi:',error);}await showExactAlarmStep();});
}
async function initializePrayerExperience(){try{const cached=localStorage.getItem('quran-prayer-schedule');if(cached){prayerSchedule=JSON.parse(cached);if(prayerSchedule?.timings)syncPrayerReminders();}}catch(error){localStorage.removeItem('quran-prayer-schedule');}showPermissionOnboarding();if(localStorage.getItem('quran-first-permissions-done')==='1'){try{const status=await Geolocation.checkPermissions();if(status.location==='granted'){const coords=await position();await resolvePrayerLocation(coords);await fetchPrayerSchedule(coords,{silent:true});}}catch(error){console.warn('Pemulihan jadwal sholat:',error);}}}
function tool(name){
 S.previousIbadahTool=S.ibadahTool;S.ibadahTool=name;S.page='ibadah-feature';render();
 const box=document.querySelector('#tool');if(!box)return;
 if(['adhkar','matsurat','hijri','zakat','inspiration'].includes(name)){box.innerHTML=renderIbadahFeature(name);return;}
 if(name==='tasbih')box.innerHTML='<div class="panel tool"><label>DZIKIR HARIAN</label><h2>Tasbih Digital</h2><div class="count" id="count">'+tasbih+'</div><p>Subhanallah · Alhamdulillah · Allahu Akbar</p><button class="gold-button" id="tap">TAP UNTUK BERDZIKIR</button><button class="reset" id="reset">Atur ulang</button></div>';
 if(name==='duas'){box.innerHTML='<div class="panel tool"><label>DOA &amp; DZIKIR</label><h2>Doa &amp; Dzikir eQuran</h2><p>Kumpulan doa dan dzikir dengan bacaan Arab, latin, terjemahan, serta sumber.</p><div id="equran-doa-content"><p class="empty">Memuat daftar doa...</p></div></div>';loadEquranDuas();return;}
 if(name==='asma'){
 const names=[
 ['الرَّحْمَٰنُ','Ar-Rahman','Yang Maha Pengasih'],['الرَّحِيمُ','Ar-Rahim','Yang Maha Penyayang'],['الْمَلِكُ','Al-Malik','Yang Maha Merajai'],['الْقُدُّوسُ','Al-Quddus','Yang Maha Suci'],['السَّلَامُ','As-Salam','Yang Maha Memberi Keselamatan'],['الْمُؤْمِنُ','Al-Mu’min','Yang Maha Memberi Keamanan'],['الْمُهَيْمِنُ','Al-Muhaymin','Yang Maha Memelihara'],['الْعَزِيزُ','Al-Aziz','Yang Maha Perkasa'],['الْجَبَّارُ','Al-Jabbar','Yang Maha Kuasa'],['الْمُتَكَبِّرُ','Al-Mutakabbir','Yang Maha Megah'],['الْخَالِقُ','Al-Khaliq','Yang Maha Pencipta'],['الْبَارِئُ','Al-Bari','Yang Maha Mengadakan'],['الْمُصَوِّرُ','Al-Musawwir','Yang Maha Membentuk Rupa'],['الْغَفَّارُ','Al-Ghaffar','Yang Maha Pengampun'],['الْقَهَّارُ','Al-Qahhar','Yang Maha Menundukkan'],['الْوَهَّابُ','Al-Wahhab','Yang Maha Pemberi Karunia'],['الرَّزَّاقُ','Ar-Razzaq','Yang Maha Pemberi Rezeki'],['الْفَتَّاحُ','Al-Fattah','Yang Maha Pembuka Rahmat'],['الْعَلِيمُ','Al-Alim','Yang Maha Mengetahui'],['الْقَابِضُ','Al-Qabid','Yang Maha Menyempitkan'],['الْبَاسِطُ','Al-Basit','Yang Maha Melapangkan'],['الْخَافِضُ','Al-Khafid','Yang Maha Merendahkan'],['الرَّافِعُ','Ar-Rafi','Yang Maha Meninggikan'],['الْمُعِزُّ','Al-Mu’izz','Yang Maha Memuliakan'],['الْمُذِلُّ','Al-Mudhill','Yang Maha Menghinakan'],['السَّمِيعُ','As-Sami','Yang Maha Mendengar'],['الْبَصِيرُ','Al-Basir','Yang Maha Melihat'],['الْحَكَمُ','Al-Hakam','Yang Maha Menetapkan'],['الْعَدْلُ','Al-Adl','Yang Maha Adil'],['اللَّطِيفُ','Al-Latif','Yang Maha Lembut'],['الْخَبِيرُ','Al-Khabir','Yang Maha Mengenal'],['الْحَلِيمُ','Al-Halim','Yang Maha Penyantun'],['الْعَظِيمُ','Al-Azim','Yang Maha Agung'],['الْغَفُورُ','Al-Ghafur','Yang Maha Pengampun'],['الشَّكُورُ','Ash-Shakur','Yang Maha Menghargai'],['الْعَلِيُّ','Al-Ali','Yang Maha Tinggi'],['الْكَبِيرُ','Al-Kabir','Yang Maha Besar'],['الْحَفِيظُ','Al-Hafiz','Yang Maha Memelihara'],['الْمُقِيتُ','Al-Muqit','Yang Maha Pemberi Kecukupan'],['الْحَسِيبُ','Al-Hasib','Yang Maha Membuat Perhitungan'],['الْجَلِيلُ','Al-Jalil','Yang Maha Luhur'],['الْكَرِيمُ','Al-Karim','Yang Maha Pemurah'],['الرَّقِيبُ','Ar-Raqib','Yang Maha Mengawasi'],['الْمُجِيبُ','Al-Mujib','Yang Maha Mengabulkan'],['الْوَاسِعُ','Al-Wasi','Yang Maha Luas'],['الْحَكِيمُ','Al-Hakim','Yang Maha Bijaksana'],['الْوَدُودُ','Al-Wadud','Yang Maha Mengasihi'],['الْمَجِيدُ','Al-Majid','Yang Maha Mulia'],['الْبَاعِثُ','Al-Ba’ith','Yang Maha Membangkitkan'],['الشَّهِيدُ','Ash-Shahid','Yang Maha Menyaksikan'],['الْحَقُّ','Al-Haqq','Yang Maha Benar'],['الْوَكِيلُ','Al-Wakil','Yang Maha Memelihara'],['الْقَوِيُّ','Al-Qawiyy','Yang Maha Kuat'],['الْمَتِينُ','Al-Matin','Yang Maha Kokoh'],['الْوَلِيُّ','Al-Waliyy','Yang Maha Melindungi'],['الْحَمِيدُ','Al-Hamid','Yang Maha Terpuji'],['الْمُحْصِي','Al-Muhsi','Yang Maha Menghitung'],['الْمُبْدِئُ','Al-Mubdi','Yang Maha Memulai'],['الْمُعِيدُ','Al-Mu’id','Yang Maha Mengembalikan'],['الْمُحْيِي','Al-Muhyi','Yang Maha Menghidupkan'],['الْمُمِيتُ','Al-Mumit','Yang Maha Mematikan'],['الْحَيُّ','Al-Hayy','Yang Maha Hidup'],['الْقَيُّومُ','Al-Qayyum','Yang Maha Mandiri'],['الْوَاجِدُ','Al-Wajid','Yang Maha Menemukan'],['الْمَاجِدُ','Al-Majid','Yang Maha Mulia'],['الْوَاحِدُ','Al-Wahid','Yang Maha Esa'],['الْأَحَدُ','Al-Ahad','Yang Maha Tunggal'],['الصَّمَدُ','As-Samad','Tempat Meminta Segala Sesuatu'],['الْقَادِرُ','Al-Qadir','Yang Maha Menentukan'],['الْمُقْتَدِرُ','Al-Muqtadir','Yang Maha Berkuasa'],['الْمُقَدِّمُ','Al-Muqaddim','Yang Maha Mendahulukan'],['الْمُؤَخِّرُ','Al-Mu’akhkhir','Yang Maha Mengakhirkan'],['الْأَوَّلُ','Al-Awwal','Yang Maha Awal'],['الْآخِرُ','Al-Akhir','Yang Maha Akhir'],['الظَّاهِرُ','Az-Zahir','Yang Maha Nyata'],['الْبَاطِنُ','Al-Batin','Yang Maha Tersembunyi'],['الْوَالِي','Al-Wali','Yang Maha Memerintah'],['الْمُتَعَالِي','Al-Muta’ali','Yang Maha Tinggi'],['الْبَرُّ','Al-Barr','Yang Maha Dermawan'],['التَّوَّابُ','At-Tawwab','Yang Maha Penerima Tobat'],['الْمُنْتَقِمُ','Al-Muntaqim','Yang Maha Pemberi Balasan'],['الْعَفُوُّ','Al-Afuww','Yang Maha Pemaaf'],['الرَّؤُوفُ','Ar-Ra’uf','Yang Maha Belas Kasih'],['مَالِكُ الْمُلْكِ','Malikul Mulk','Yang Maha Menguasai Kerajaan'],['ذُو الْجَلَالِ وَالْإِكْرَامِ','Dzul Jalali wal Ikram','Yang Memiliki Kebesaran dan Kemuliaan'],['الْمُقْسِطُ','Al-Muqsit','Yang Maha Adil'],['الْجَامِعُ','Al-Jami','Yang Maha Mengumpulkan'],['الْغَنِيُّ','Al-Ghaniyy','Yang Maha Kaya'],['الْمُغْنِي','Al-Mughni','Yang Maha Memberi Kekayaan'],['الْمَانِعُ','Al-Mani','Yang Maha Mencegah'],['الضَّارُّ','Ad-Darr','Yang Maha Menentukan Bahaya'],['النَّافِعُ','An-Nafi','Yang Maha Memberi Manfaat'],['النُّورُ','An-Nur','Yang Maha Bercahaya'],['الْهَادِي','Al-Hadi','Yang Maha Memberi Petunjuk'],['الْبَدِيعُ','Al-Badi','Yang Maha Pencipta Keindahan'],['الْبَاقِي','Al-Baqi','Yang Maha Kekal'],['الْوَارِثُ','Al-Warith','Yang Maha Pewaris'],['الرَّشِيدُ','Ar-Rashid','Yang Maha Membimbing'],['الصَّبُورُ','As-Sabur','Yang Maha Sabar']
 ];
 box.innerHTML='<div class="panel tool"><label>ASMAUL HUSNA</label><h2>99 Nama Allah</h2><p>Mengenal dan menghayati nama-nama Allah yang indah.</p></div><div class="asma-list">'+names.map((n,i)=>'<article class="asma-item"><span class="number">'+(i+1)+'</span><div><div class="arabic">'+n[0]+'</div><b>'+n[1]+'</b><small>'+n[2]+'</small></div></article>').join('')+'</div>';
 }
 if(name==='prayer'){box.innerHTML=prayerMarkup();if(prayerSchedule)renderPrayerSchedule();else if(prayerLocation)fetchPrayerSchedule(prayerLocation,{silent:true}).catch(error=>console.warn('Jadwal sholat:',error));}
 if(name==='prayer-settings')box.innerHTML=prayerSettingsMarkup();
 if(name==='qibla')box.innerHTML='<div class="panel tool qibla-panel"><label>ARAH KIBLAT</label><h2>Kompas Kiblat</h2><p>Arah Ka’bah berdasarkan lokasi dan sensor kompas perangkat.</p><div class="qibla-compass"><div class="qibla-ring" id="qibla-ring"><span class="north">U</span><span class="east">T</span><span class="south">S</span><span class="west">B</span></div><div class="qibla-needle" id="qibla-needle"><span></span></div><div class="qibla-center">۞</div></div><div class="qibla-degree" id="qibla-degree">--°</div><div class="qibla-direction" id="qibla-direction">Arah kiblat belum dihitung</div><button class="gold-button" id="locate">Aktifkan kompas & lokasi</button><div class="qibla-status" id="result">Pastikan GPS aktif dan jauhkan ponsel dari benda bermagnet.</div></div>';
 
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tafsir){
const [sn,an]=b.dataset.tafsir.split(':').map(Number);
const panel=b.closest('.ayah')?.querySelector('.tafsir-content');
if(!panel)return;
if(panel.dataset.loaded==='1'){
panel.hidden=!panel.hidden;
b.textContent=panel.hidden?'Baca Tafsir':'Tutup Tafsir';
return;
}
panel.hidden=false;
panel.innerHTML='<p>Memuat tafsir...</p>';
b.disabled=true;
try{
const rows=await getSurahTafsir(sn);
const item=rows.find(x=>Number(x.ayat)===an)||rows[an-1];
const tafsir=item?.teks||item?.tafsir||item?.text;
if(!tafsir)throw Error('Tafsir ayat tidak tersedia.');
panel.innerHTML='<div class="tafsir-heading">TAFSIR AYAT</div><p>'+esc(tafsir)+'</p>';
panel.dataset.loaded='1';
b.textContent='Tutup Tafsir';
}catch(error){
panel.innerHTML='<p>'+esc(error.message||'Gagal memuat tafsir.')+'</p>';
b.textContent='Coba Lagi';
}finally{b.disabled=false;}
return;
}
if(b.dataset.doaDetail){openEquranDua(b.dataset.doaDetail);return;}
 if(b.dataset.doaGroup!==undefined){doaGroup=b.dataset.doaGroup;const area=document.querySelector('#equran-doa-content');if(area)area.innerHTML=renderEquranDuaList();return;}
 if(b.hasAttribute('data-doa-back-list')){doaSelected=null;const area=document.querySelector('#equran-doa-content');if(area)area.innerHTML=renderEquranDuaList();return;}
 if(b.hasAttribute('data-doa-retry')){loadEquranDuas(true);return;}
 if(await handleIbadahFeatureClick(b,toast))return;
 if(b.hasAttribute('data-tracker-back')){S.page='ibadah';S.ibadahTool=null;S.previousIbadahTool=null;render();return;}
 if(b.hasAttribute('data-feature-back')){handleHardwareBack();return;}
 if(b.hasAttribute('data-ibadah-back')){handleHardwareBack();return;}
 if(b.hasAttribute('data-detail-back')){handleHardwareBack();return;}
 if(b.dataset.themeChoice){S.theme=b.dataset.themeChoice;localStorage.setItem('quran-theme',S.theme);applyTheme();render();toast('Tema aplikasi diperbarui.');return;}
 if(b.hasAttribute('data-refresh-daily-verse')){loadDailyVerse(true);return;}
 if(b.dataset.page){S.ibadahTool=null;S.previousIbadahTool=null;if(qiblaListener){qiblaListener.remove();qiblaListener=null;window.Capacitor?.Plugins?.QiblaCompass?.stop();}S.page=b.dataset.page;render();if(S.page==='quran')load();if(S.page==='home')loadDailyVerse();}
 if(b.hasAttribute('data-search-ayah')){const q=document.querySelector('#ayah-search')?.value.trim();if(!q){toast('Masukkan kata yang ingin dicari.');return;}S.searchAyahQuery=q;S.searchLoading=true;S.searchResults=[];document.querySelector('#ayah-search-results').innerHTML='<p class="empty">Mencari ayat...</p>';try{const data=await searchAyahs(q);S.searchResults=data.matches||[];document.querySelector('#ayah-search-results').innerHTML=S.searchResults.length?S.searchResults.map(searchResultCard).join(''):'<p class="empty">Ayat tidak ditemukan.</p>';}catch(err){document.querySelector('#ayah-search-results').innerHTML='<p class="empty">'+esc(err.message)+'</p>';}finally{S.searchLoading=false;}}
 if(b.hasAttribute('data-toggle-words')){S.showWordTranslation=!S.showWordTranslation;render();return;}
 if(b.dataset.open){S.detailReturnPage=S.page;openSurah(b.dataset.open,b.dataset.ayah||1);}
 if(b.dataset.list==='juz'){S.quranList='juz';document.querySelectorAll('[data-list]').forEach(x=>x.classList.toggle('selected',x.dataset.list==='juz'));document.querySelector('#list').innerHTML=juzListMarkup();}
 if(b.dataset.list==='surah'){S.quranList='surah';S.search='';render();}
 if(b.dataset.nativePicker){
  const reciters=[['equran.01','Abdullah Al-Juhany'],['equran.02','Abdul-Muhsin Al-Qasim'],['ar.abdurrahmaansudais','Abdurrahman As-Sudais'],['equran.04','Ibrahim Al-Dossari'],['ar.alafasy','Misyari Rasyid Al-Afasi'],['equran.06','Yasser Al-Dosari']];
  const groups={reciter:{title:'Pilih Qari',items:reciters},arabic:{title:'Ukuran tulisan Arab',items:[['26','Kecil'],['30','Sedang'],['34','Besar'],['38','Sangat besar']]},translation:{title:'Ukuran terjemahan',items:[['12','Kecil'],['13','Sedang'],['15','Besar'],['17','Sangat besar']]},spacing:{title:'Jarak antarbaris',items:[['1.6','Rapat'],['2.0','Normal'],['2.4','Renggang'],['2.8','Sangat renggang']]}};
  const group=groups[b.dataset.nativePicker],key=b.dataset.nativePicker;
  try{
   const plugin=window.Capacitor?.Plugins?.NativePicker;
   if(!plugin){toast('Dialog native tersedia pada aplikasi Android.');return;}
   const current=key==='reciter'?S.reciter:key==='arabic'?S.arabicSize:key==='translation'?S.translationSize:S.lineSpacing;
   const selectedIndex=Math.max(0,group.items.findIndex(x=>x[0]===current));
   const result=await plugin.show({title:group.title,options:group.items.map(x=>x[1]),selectedIndex});
   if(result?.cancelled||result?.index==null)return;
   const value=group.items[result.index][0];
   if(key==='reciter'){S.reciter=value;localStorage.setItem('quran-reciter',value);toast('Qari disimpan.');}
   if(key==='arabic'){S.arabicSize=value;localStorage.setItem('quran-arabic-size',value);applyReadingSettings();toast('Ukuran tulisan Arab disimpan.');}
   if(key==='translation'){S.translationSize=value;localStorage.setItem('quran-translation-size',value);applyReadingSettings();toast('Ukuran terjemahan disimpan.');}
   if(key==='spacing'){S.lineSpacing=value;localStorage.setItem('quran-line-spacing',value);applyReadingSettings();toast('Jarak antarbaris disimpan.');}
   render();
  }catch(err){toast('Tidak dapat membuka pilihan native.');console.error(err);}
 }
 if(b.dataset.tool==='tracker'){S.page='tracker';S.ibadahTool=null;S.previousIbadahTool=null;render();return;}
 if(b.dataset.tool){if(b.dataset.tool!=='prayer'&&prayerCountdownTimer){clearInterval(prayerCountdownTimer);prayerCountdownTimer=null;}if(b.dataset.tool!=='qibla'&&qiblaListener){qiblaListener.remove();qiblaListener=null;window.Capacitor?.Plugins?.QiblaCompass?.stop();}tool(b.dataset.tool);}
 if(b.dataset.tool&&b.dataset.tool!=='duas'&&audioPlayer&&!audioPlayer.paused){audioPlayer.pause();if(activeAudioButton)activeAudioButton.textContent='▶ Dengarkan';activeAudioButton=null;}
 if(b.dataset.audio){const url=b.dataset.audio,bismillahUrl=b.dataset.bismillah||'';if(audioPlayer&&activeAudioButton===b){if(audioPlayer.paused){audioPlayer.play();b.textContent='Ⅱ Jeda';}else{audioPlayer.pause();b.textContent='▶ Lanjutkan';}return;}if(audioPlayer)audioPlayer.pause();if(activeAudioButton)activeAudioButton.textContent='▶ Dengarkan';document.querySelectorAll('.ayah.playing').forEach(x=>x.classList.remove('playing'));const currentAyah=b.closest('.ayah');if(currentAyah){currentAyah.classList.add('playing');currentAyah.scrollIntoView({behavior:'smooth',block:'center'});const key=currentAyah.id.replace('ayah-','').split('-').map(Number);S.last={number:key[0],name:S.surahs.find(x=>x.number===key[0])?.englishName||S.surahs.find(x=>x.number===key[0])?.name||S.detailName,ayah:key[1]};localStorage.setItem('quran-last-read',JSON.stringify(S.last));}activeAudioButton=b;b.textContent='Ⅱ Jeda';let playingBismillah=!!bismillahUrl;const playAudio=(src)=>{audioPlayer=new Audio(src);audioPlayer.addEventListener('ended',()=>{if(playingBismillah){playingBismillah=false;playAudio(url);return;}const finishedButton=activeAudioButton;if(finishedButton)finishedButton.textContent='▶ Dengarkan';activeAudioButton=null;const buttons=[...document.querySelectorAll('.audio-play')];const next=buttons[buttons.indexOf(finishedButton)+1];if(next)next.click();else document.querySelectorAll('.ayah.playing').forEach(x=>x.classList.remove('playing'));});audioPlayer.addEventListener('error',()=>{if(playingBismillah){playingBismillah=false;playAudio(url);return;}toast('Audio gagal diputar. Periksa koneksi internet.');if(activeAudioButton)activeAudioButton.textContent='▶ Dengarkan';activeAudioButton=null;});audioPlayer.play().catch(()=>{toast('Audio tidak dapat diputar.');b.textContent='▶ Dengarkan';activeAudioButton=null;});};playAudio(playingBismillah?bismillahUrl:url);}
 if(b.dataset.progress){const [s,a]=b.dataset.progress.split(':').map(Number),globalAyah=Number(b.dataset.global),juz=Number(b.dataset.juz),page=Number(b.dataset.page);S.last={number:s,name:S.surahs.find(x=>x.number===s)?.englishName||b.dataset.name,ayah:a};localStorage.setItem('quran-last-read',JSON.stringify(S.last));try{const state=JSON.parse(localStorage.getItem('quran-tracker-v2')||'null')||{goal:{targetDays:60,totalVerses:6236,currentVerse:0,currentJuz:1,currentPage:1,dailyTarget:104},days:{}};state.goal=state.goal||{};state.days=state.days||{};const now=new Date(),key=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0'),day=state.days[key]||{items:{},readPages:[]};day.readPages=Array.isArray(day.readPages)?day.readPages:[];if(Number.isInteger(page)&&page>0&&!day.readPages.includes(page))day.readPages.push(page);state.days[key]=day;state.goal.currentVerse=Math.max(0,Math.min(Number(state.goal.totalVerses)||6236,globalAyah||0));if(juz>0)state.goal.currentJuz=juz;if(page>0)state.goal.currentPage=page;localStorage.setItem('quran-tracker-v2',JSON.stringify(state));}catch(error){console.warn('Gagal memperbarui progres Tracker Ibadah:',error);}toast('Posisi bacaan '+b.dataset.name+' ayat '+a+' tersimpan. Progres khatam dan halaman harian diperbarui.');}
 if(b.dataset.save){const [s,a]=b.dataset.save.split(':').map(Number);const i=S.bookmarks.findIndex(x=>x.surah===s&&x.ayah===a);if(i>=0)S.bookmarks.splice(i,1);else S.bookmarks.push({surah:s,ayah:a,name:b.dataset.name,text:b.dataset.ar,translation:b.dataset.tr});save();render();}
 if(b.dataset.juz){S.detailReturnPage='quran';S.page='detail';S.detailType='juz';S.detailName='Juz '+b.dataset.juz;S.surah=null;if(audioPlayer){audioPlayer.pause();audioPlayer=null;activeAudioButton=null;}render();try{const pair=await getJuz(b.dataset.juz);const ar=pair[0],tr=pair[1];S.surah=[{number:ar.ayahs[0].surah.number,name:S.detailName,englishName:S.detailName,numberOfAyahs:ar.ayahs.length,ayahs:ar.ayahs.map(x=>({...x,numberInSurah:x.numberInSurah}))},{ayahs:tr.ayahs.map(x=>({text:x.text}))}];try{const juzAudio=await getJuzAudio(b.dataset.juz,S.reciter);juzAudio.bismillahAudio=await getBismillahAudio(S.reciter);S.surah.push(juzAudio);}catch(audioError){console.warn('Audio juz tidak tersedia:',audioError);toast('Ayat berhasil dimuat, tetapi audio qari belum tersedia.');}}catch(err){toast(err.message);S.page='quran';}render();}
 if(b.dataset.prayerPicker){
  const name=b.dataset.prayerName,key=b.dataset.prayerPicker;
  const groups={lead:{title:'Waktu pengingat · '+name,items:[['0','Tepat waktu sholat'],['5','5 menit sebelumnya'],['10','10 menit sebelumnya'],['15','15 menit sebelumnya'],['30','30 menit sebelumnya']]},sound:{title:'Pilih suara adzan · '+name,items:[['adhan','Adzan lengkap'],['fajr','Adzan Subuh'],['short','Notifikasi pendek'],['silent','Senyap']]}};
  const group=groups[key],plugin=window.Capacitor?.Plugins?.NativePicker;
  if(!plugin){toast('Pilihan Material tersedia pada aplikasi Android.');return;}
  const current=prayerSettings[name]?.[key]??(key==='lead'?'0':'adhan');
  try{
   const result=await plugin.show({title:group.title,options:group.items.map(x=>x[1]),selectedIndex:Math.max(0,group.items.findIndex(x=>x[0]===String(current)))});
   if(result?.cancelled||result?.index==null)return;
   if(!prayerSettings[name])prayerSettings[name]={enabled:true,lead:'0',sound:name==='Subuh'?'fajr':'adhan'};
   prayerSettings[name][key]=group.items[result.index][0];
   localStorage.setItem('quran-prayer-settings',JSON.stringify(prayerSettings));
   const label=document.querySelector('[data-prayer-picker="'+key+'"][data-prayer-name="'+name+'"] .picker-value');
   if(label)label.textContent=group.items[result.index][1];
   syncPrayerReminders({force:true});
   toast('Pengaturan '+name+' disimpan.');
  }catch(error){console.error(error);toast('Pilihan tidak dapat dibuka.');}
  return;
 }
 if(b.dataset.prayerTest){const plugin=window.Capacitor?.Plugins?.PrayerReminder;if(!plugin){toast('Tes audio tersedia pada aplikasi Android.');return;}try{await plugin.testAdhan({sound:b.dataset.prayerTest});toast('Tes suara dimulai. Gunakan Hentikan Suara untuk berhenti.');}catch(error){toast('Audio adzan belum tersedia atau gagal diputar.');console.error(error);}return;}
 if(b.hasAttribute('data-prayer-stop')){const plugin=window.Capacitor?.Plugins?.PrayerReminder;if(plugin)await plugin.stopAdhan();toast('Perintah menghentikan suara dikirim.');return;}
 if(b.dataset.prayerExactSettings){const plugin=window.Capacitor?.Plugins?.PrayerReminder;if(plugin){await plugin.openExactAlarmSettings();}else toast('Pengaturan alarm tersedia pada aplikasi Android.');return;}
 if(b.id==='tap'){tasbih++;document.querySelector('#count').textContent=tasbih;}
 if(b.id==='reset'){tasbih=0;document.querySelector('#count').textContent=0;}
 if(b.id==='locate'){const out=document.querySelector('#result');out.textContent='Mengambil lokasi...';try{const c=await position();const isPrayer=!!b.closest('.prayer-tool');if(isPrayer){prayerLocation={latitude:c.latitude,longitude:c.longitude,label:c.latitude.toFixed(3)+', '+c.longitude.toFixed(3)};localStorage.setItem('quran-prayer-location',JSON.stringify(prayerLocation));const url='https://api.aladhan.com/v1/timings?latitude='+c.latitude+'&longitude='+c.longitude+'&method=20&school=0';const r=await fetch(url);const j=await r.json();if(j.code!==200)throw Error('Data jadwal sholat tidak tersedia.');savePrayerSchedule(j.data);out.textContent='Jadwal berhasil diperbarui dari lokasi GPS.';const loc=document.querySelector('.prayer-location');if(loc)loc.textContent='Lokasi GPS: '+prayerLocation.label;renderPrayerSchedule();}else{const toRad=x=>x*Math.PI/180;const lat1=toRad(c.latitude),lat2=toRad(21.422487),dLon=toRad(39.826206-c.longitude);const y=Math.sin(dLon)*Math.cos(lat2);const x=Math.cos(lat1)*Math.sin(lat2)-Math.sin(lat1)*Math.cos(lat2)*Math.cos(dLon);qiblaBearing=(Math.atan2(y,x)*180/Math.PI+360)%360;document.querySelector('#qibla-degree').textContent=qiblaBearing.toFixed(1)+'°';document.querySelector('#qibla-direction').textContent='Azimut kiblat dari utara';out.textContent='Lokasi ditemukan. Mengaktifkan sensor kompas...';const compass=window.Capacitor?.Plugins?.QiblaCompass;if(!compass)throw Error('Kompas native belum tersedia. Sinkronkan dan build ulang aplikasi Android.');if(qiblaListener){await qiblaListener.remove();qiblaListener=null;}qiblaListener=await compass.addListener('heading',event=>{currentHeading=Number(event.heading)||0;updateQiblaDisplay();});await compass.start();out.textContent='Kompas aktif. Putar ponsel perlahan hingga jarum mengarah ke atas.';}}catch(err){out.textContent=err.message;}}
});
function applyTheme(){const prefersDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.dataset.theme=S.theme==='system'?(prefersDark?'dark':'light'):S.theme;document.querySelectorAll('[data-theme-choice]').forEach(b=>b.classList.toggle('selected',b.dataset.themeChoice===S.theme));}
if(window.matchMedia){window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',()=>{if(S.theme==='system')applyTheme();});}
function applyReadingSettings(){document.documentElement.style.setProperty('--arabic-size',S.arabicSize+'px');document.documentElement.style.setProperty('--arabic-line-height',S.lineSpacing);document.documentElement.style.setProperty('--translation-size',S.translationSize+'px');}
applyReadingSettings();
applyTheme();
document.addEventListener('change',e=>{handleIbadahFeatureChange(e);if(e.target.id==='reciter-select'){S.reciter=e.target.value;localStorage.setItem('quran-reciter',S.reciter);toast('Pilihan qari disimpan. Buka surah berikutnya untuk menggunakan suara ini.');}if(e.target.id==='arabic-size'){S.arabicSize=e.target.value;localStorage.setItem('quran-arabic-size',S.arabicSize);applyReadingSettings();toast('Ukuran tulisan Arab disimpan.');}if(e.target.id==='translation-size'){S.translationSize=e.target.value;localStorage.setItem('quran-translation-size',S.translationSize);applyReadingSettings();toast('Ukuran terjemahan disimpan.');}if(e.target.id==='line-spacing'){S.lineSpacing=e.target.value;localStorage.setItem('quran-line-spacing',S.lineSpacing);applyReadingSettings();toast('Jarak antarbaris disimpan.');}});
document.addEventListener('change',e=>{const n=e.target.dataset.prayerEnabled||e.target.dataset.prayerLead||e.target.dataset.prayerSound;if(n){if(!prayerSettings[n])prayerSettings[n]={enabled:true,lead:'0',sound:n==='Subuh'?'fajr':'adhan'};if(e.target.dataset.prayerEnabled)prayerSettings[n].enabled=e.target.checked;if(e.target.dataset.prayerLead)prayerSettings[n].lead=e.target.value;if(e.target.dataset.prayerSound)prayerSettings[n].sound=e.target.value;localStorage.setItem('quran-prayer-settings',JSON.stringify(prayerSettings));syncPrayerReminders({force:true});toast('Pengaturan pengingat '+n+' disimpan.');}});
document.addEventListener('input',e=>{handleIbadahFeatureInput(e);if(e.target.id==='dua-search'){const box=document.querySelector('#tool');if(box){const query=e.target.value;const filtered=dailyDuas.filter(d=>(d.title+' '+d.meaning+' '+d.source).toLowerCase().includes(query.toLowerCase()));const count=box.querySelector('.dua-count');if(count)count.textContent=filtered.length+' dari '+dailyDuas.length+' doa';const list=box.querySelector('.dua-list');if(list)list.innerHTML=filtered.map(d=>'<article class=\"dua-card\"><div class=\"dua-card-top\"><span class=\"number\">'+(dailyDuas.indexOf(d)+1)+'</span><b>'+esc(d.title)+'</b></div><div class=\"arabic dua-arabic\">'+d.arabic+'</div><p class=\"dua-latin\">'+esc(d.latin)+'</p><p class=\"dua-meaning\">'+esc(d.meaning)+'</p><small class=\"dua-source\">Sumber: '+esc(d.source)+'</small></article>').join('')||'<p class=\"empty\">Doa tidak ditemukan.</p>';}}if(e.target.id==='search'){S.search=e.target.value;const arr=S.surahs.filter(x=>(x.name+' '+x.englishName+' '+x.number).toLowerCase().includes(S.search.toLowerCase()));document.querySelector('#list').innerHTML=arr.map(card).join('')||'<p class="empty">Surah tidak ditemukan.</p>'; }});
document.addEventListener('input',e=>{if(e.target.id==='equran-doa-search'){doaQuery=e.target.value;const results=document.querySelector('#equran-doa-results');if(results)results.innerHTML=renderEquranDuaResults();}});
function handleHardwareBack(){
 if(S.page==='tracker'){S.page='ibadah';S.ibadahTool=null;S.previousIbadahTool=null;render();return;}
 if(S.page==='ibadah-feature'){if(S.ibadahTool==='prayer-settings'&&S.previousIbadahTool==='prayer'){tool('prayer');return;}if(prayerCountdownTimer){clearInterval(prayerCountdownTimer);prayerCountdownTimer=null;}if(qiblaListener){qiblaListener.remove();qiblaListener=null;window.Capacitor?.Plugins?.QiblaCompass?.stop();}S.page='ibadah';S.ibadahTool=null;S.previousIbadahTool=null;render();return;}
 if(S.page==='ibadah'&&S.ibadahTool){
  if(S.ibadahTool==='prayer-settings'&&S.previousIbadahTool==='prayer'){tool('prayer');return;}
  if(prayerCountdownTimer){clearInterval(prayerCountdownTimer);prayerCountdownTimer=null;}
  if(qiblaListener){qiblaListener.remove();qiblaListener=null;window.Capacitor?.Plugins?.QiblaCompass?.stop();}
  S.ibadahTool=null;S.previousIbadahTool=null;
  const heading=document.querySelector('.ibadah-heading'),menu=document.querySelector('.ibadah-grid'),box=document.querySelector('#tool');
  if(heading)heading.hidden=false;if(menu)menu.hidden=false;if(box)box.innerHTML='';
  return;
 }
 if(S.page==='detail'){
  if(audioPlayer&&!audioPlayer.paused){audioPlayer.pause();if(activeAudioButton)activeAudioButton.textContent='▶ Dengarkan';activeAudioButton=null;}
  const target=S.detailReturnPage||'quran';S.page=target;S.surah=null;S.showWordTranslation=false;render();
  if(target==='quran')load();
  return;
 }
 if(S.page!=='home'){S.page='home';S.ibadahTool=null;S.previousIbadahTool=null;render();return;}
 if(window.confirm('Keluar dari Quran Premium?'))App.exitApp();
}
async function verifyExactAlarmPermissionOnResume(){
 const plugin=window.Capacitor?.Plugins?.PrayerReminder;
 if(!plugin||(!prayerOnboardingWaitingForExactAlarm&&!prayerOnboardingLayer))return;
 try{
  const result=await plugin.checkExactAlarmPermission();
  if(result?.allowed){
   if(prayerOnboardingLayer)await finishPrayerOnboarding();
   else{localStorage.setItem('quran-exact-alarm-onboarding-v1','1');prayerOnboardingWaitingForExactAlarm=false;prayerOnboardingLegacyOnly=false;}
  }else if(prayerOnboardingWaitingForExactAlarm)toast('Izin Alarm & pengingat belum aktif. Silakan aktifkan lalu kembali ke Quran Premium.');
 }catch(error){console.warn('Pemeriksaan ulang izin alarm:',error);}
}
if(Capacitor.isNativePlatform()){
 App.addListener('backButton',handleHardwareBack).catch(error=>console.warn('Listener tombol kembali tidak aktif:',error));
}
if(window.Capacitor?.isNativePlatform?.()){
 App.addListener('appStateChange',async({isActive})=>{if(isActive){await verifyExactAlarmPermissionOnResume();if(S.page==='home')await loadDailyVerse();}});
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){verifyExactAlarmPermissionOnResume();if(S.page==='home')loadDailyVerse();}});
 window.addEventListener('focus',()=>verifyExactAlarmPermissionOnResume());
}
render();
loadDailyVerse();
initializePrayerExperience();
