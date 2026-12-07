(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const chat = $('chat');
  const go = $('go');
  const analyzeLabel = $('analyzeLabel');
  const status = $('status');
  const out = $('out');
  const resultPill = $('resultPill');
  const languageSelect = $('languageSelect');
  const outputLanguage = $('outputLanguage');
  const saveConsent = $('saveConsent');
  const historyList = $('historyList');
  const historyCount = $('historyCount');
  const storeKey = 'nique_saved_analyses_v2';
  const maxSaved = 30;
  let locale = 'en';
  let active = null;
  let isBusy = false;

  const translations = {
    en: {
      sidebarHello:'hello, clarity',sidebarNote:'A kinder way to understand.',sidebarDesc:'One conversation at a time.',tryNique:'Try Nique',eyebrow:'YOUR LITTLE CORNER OF CLARITY',privacyPill:'Privacy first · AI-assisted',welcome:'WELCOME TO NIQUE',
      feature1:'Summaries',feature1Desc:'Understand the big picture.',feature2:'Tone detection',feature2Desc:'Notice what words might feel like.',feature3:'Fair perspectives',feature3Desc:'Make space for both sides.',feature4:'Better clarity',feature4Desc:'Find a way forward together.',studioEyebrow:'LET\'S UNPACK IT',twoVoices:'Two voices',guideEyebrow:'A GENTLE GUIDE',step1Desc:'Paste a chat between two people, just as it happened.',step2Desc:'We examine the summary and each person\'s tone.',step3Desc:'Get a balanced take, without picking a winner.',reminder:'A little reminder',reminderDesc:'Words can sound different than intended. Nique offers interpretations, not verdicts.',insightsEyebrow:'THE BIGGER PICTURE',bannerTitle:'Understanding each other is a beautiful place to start.',bannerDesc:'Thoughtful conversations. Softer perspectives. Better connections.',newAnalysis:'New analysis',conversationPlaceholder:'Ayse: You promised you would call yesterday.\nMehmet: Sorry, I got caught up with work.',
      dashboard:'Dashboard', analyze:'Analyze', insightsNav:'My insights', historyNav:'History', howNav:'How it works',
      langLabel:'Language', heroTitle:'Every story has', heroTitleAccent:'two sides.',
      heroDesc:'A softer space to untangle conversations and see both perspectives clearly.', heroAction:'Find some clarity',
      studioTitle:'Conversation studio', pasteLabel:'Paste your conversation', pseudonymTip:'Use made-up names for privacy',
      saveConsent:'Save chat and analysis in this browser (not encrypted)', outputLabel:'Analysis language', outputAuto:'Match conversation',
      tryExample:'Try an example', clear:'Clear', analyzeButton:'Analyze conversation', loadingButton:'Analyzing…',
      offlineDemo:'View exam backup demo', demoNote:'Clearly labeled example — no API request',
      howTitle:'How Nique works', step1:'Share the conversation', step2:'See the perspectives', step3:'Find a clearer path',
      insightsTitle:'Your insights', ready:'Ready when you are', emptyTitle:'Clarity is just a conversation away.',
      emptyDesc:'Once you analyze a chat, a thoughtful summary and both perspectives will appear here.', startConversation:'Start with a conversation',
      historyEyebrow:'YOUR SAVED REFLECTIONS', historyTitle:'Conversation history',
      historyExplainer:'Optional, local to this browser. Saved chats are not encrypted; avoid real names and sensitive messages.',
      deleteAll:'Delete all saved', privacyEyebrow:'BEFORE YOU SHARE', privacyTitle:'Your privacy matters',
      privacyBody:'Live analysis sends the conversation to Google’s Gemini service for processing. Nique does not save analysis history unless you choose to save it in this browser. Browser storage is not encrypted; clear it on shared devices. AI tone judgments are interpretations, not facts.',
      footerMade:'made for meaningful conversations', footerCaution:'AI can help you reflect, but cannot know anyone’s true intentions.',
      summaryTitle:'The conversation, in a nutshell', perspectiveTitle:'A balanced perspective', evidenceTitle:'WORDS THAT INFORMED THIS',
      pointsTitle:'WHAT THEY EXPRESSED', evaluationTitle:'FAIR EVALUATION', improveTitle:'A clearer way to say it',
      stepsTitle:'Practical next steps', noEvidence:'No exact supporting quotes were supplied for this tone.',
      noRewrite:'No suggested rewrite was provided for this person.', evidenceNotice:'Text alone cannot prove feelings or intentions.',
      copy:'Copy analysis', print:'Print / Save PDF', saved:'Saved on this device', saveError:'Could not save. Browser storage may be blocked or full.',
      copied:'Copied!', copyError:'Copy was blocked by your browser.', live:'Live AI analysis', demo:'EXAM BACKUP DEMO — PREGENERATED EXAMPLE, NOT LIVE AI',
      analysisComplete:'Analysis complete.', analysisStarted:'Sending conversation to Gemini. The server may retry busy models.',
      noChat:'Paste a conversation between two people first.', badServer:'Nique received an unreadable server response. Check PowerShell.',
      badAnalysis:'The server returned an incomplete analysis.', analysisFailed:'Analysis failed: ',
      sampleLoaded:'Example loaded. Click Analyze for a live AI request.', demoLoaded:'Demo opened. No API request was made.',
      noHistory:'Nothing saved yet. Tick “Save chat and analysis” before your next live analysis.',
      historySaved:' saved', open:'Open', rename:'Rename', delete:'Delete', confirmDelete:'Delete this saved analysis?',
      confirmAll:'Delete ALL saved conversations and analyses from this browser?', renamePrompt:'Rename this analysis:',
      deletionDone:'Saved history cleared from this browser.', demoName:'Example disagreement (demo)',
      errorLabel:'Error', confidenceNotice:'Tone labels are interpretations based on the words provided, not measurements.',
      sampleLabel:'Example conversation',
    },
    tr: {
      sidebarHello:'merhaba, anlayış',sidebarNote:'Anlamanın daha nazik bir yolu.',sidebarDesc:'Her seferinde bir konuşma.',tryNique:'Nique’yi dene',eyebrow:'ANLAYIŞ KÖŞENİZ',privacyPill:'Gizlilik öncelikli · Yapay zekâ destekli',welcome:'NIQUE’YE HOŞ GELDİNİZ',
      feature1:'Özetler',feature1Desc:'Büyük resmi anlayın.',feature2:'Ton analizi',feature2Desc:'Sözcüklerin nasıl algılanabileceğini görün.',feature3:'Tarafsız bakış',feature3Desc:'Her iki tarafa da yer açın.',feature4:'Daha net iletişim',feature4Desc:'Birlikte ileriye bakın.',studioEyebrow:'BİRLİKTE İNCELEYELİM',twoVoices:'İki kişi',guideEyebrow:'KISA BİR REHBER',step1Desc:'İki kişi arasındaki sohbeti olduğu gibi yapıştırın.',step2Desc:'Özet ve her kişinin iletişim tonunu inceleyin.',step3Desc:'Kazanan seçmeden dengeli bir değerlendirme alın.',reminder:'Küçük bir hatırlatma',reminderDesc:'Sözcükler amaçlanandan farklı algılanabilir. Nique yorum yapar, hüküm vermez.',insightsEyebrow:'GENEL BAKIŞ',bannerTitle:'Birbirimizi anlamak güzel bir başlangıç.',bannerDesc:'Düşünceli sohbetler. Daha yapıcı bakış açıları. Daha güçlü iletişim.',newAnalysis:'Yeni analiz',conversationPlaceholder:'Ayşe: Dün beni arayacağını söylemiştin.\nMehmet: Özür dilerim, işte çok yoğundum.',
      dashboard:'Gösterge paneli', analyze:'Analiz et', insightsNav:'Analizlerim', historyNav:'Geçmiş', howNav:'Nasıl çalışır?',
      langLabel:'Dil', heroTitle:'Her hikâyenin', heroTitleAccent:'iki tarafı vardır.',
      heroDesc:'Konuşmaları anlamlandırmak ve iki tarafın bakış açısını daha net görmek için nazik bir alan.', heroAction:'Daha net gör',
      studioTitle:'Konuşma stüdyosu', pasteLabel:'Konuşmayı buraya yapıştırın', pseudonymTip:'Gizlilik için takma ad kullanın',
      saveConsent:'Konuşmayı ve analizi bu tarayıcıya kaydet (şifrelenmez)', outputLabel:'Analiz dili', outputAuto:'Konuşmanın dili',
      tryExample:'Örnek yükle', clear:'Temizle', analyzeButton:'Konuşmayı analiz et', loadingButton:'Analiz ediliyor…',
      offlineDemo:'Sınav için örnek gösterim', demoNote:'Açıkça işaretlenmiş örnek — API isteği yok',
      howTitle:'Nique nasıl çalışır?', step1:'Konuşmayı paylaşın', step2:'Bakış açılarını görün', step3:'Daha iyi bir yol bulun',
      insightsTitle:'Analiz sonuçları', ready:'Başlamaya hazır', emptyTitle:'Daha net anlamak bir konuşma kadar yakın.',
      emptyDesc:'Bir konuşmayı analiz ettiğinizde özet ve iki tarafın değerlendirmesi burada görünür.', startConversation:'Bir konuşmayla başlayın',
      historyEyebrow:'KAYDEDİLEN ANALİZLER', historyTitle:'Konuşma geçmişi',
      historyExplainer:'İsteğe bağlı olarak yalnızca bu tarayıcıda saklanır. Kayıtlar şifrelenmez; gerçek ad ve hassas mesaj kullanmayın.',
      deleteAll:'Tüm kayıtları sil', privacyEyebrow:'PAYLAŞMADAN ÖNCE', privacyTitle:'Gizliliğiniz önemli',
      privacyBody:'Canlı analiz, konuşmayı işlenmek üzere Google Gemini hizmetine gönderir. Nique, bu tarayıcıya kaydetmeyi seçmediğiniz sürece analiz geçmişini saklamaz. Tarayıcı verileri şifrelenmez; ortak cihazlarda silin. Yapay zekânın ton yorumları kesin bilgi değildir.',
      footerMade:'anlamlı konuşmalar için tasarlandı', footerCaution:'Yapay zekâ düşünmenize yardımcı olur ama kişilerin gerçek niyetini bilemez.',
      summaryTitle:'Konuşmanın özeti', perspectiveTitle:'Dengeli bir bakış açısı', evidenceTitle:'BU YORUMU DESTEKLEYEN SÖZLER',
      pointsTitle:'İFADE ETTİKLERİ', evaluationTitle:'TARAFSIZ DEĞERLENDİRME', improveTitle:'Daha açık bir ifade',
      stepsTitle:'Uygulanabilir sonraki adımlar', noEvidence:'Bu ton yorumuna ilişkin doğrudan alıntı sağlanmadı.',
      noRewrite:'Bu kişi için yeniden ifade önerisi sağlanmadı.', evidenceNotice:'Yalnızca yazılardan duygu veya niyet kesin olarak anlaşılamaz.',
      copy:'Analizi kopyala', print:'Yazdır / PDF kaydet', saved:'Bu cihaza kaydedildi', saveError:'Kaydedilemedi. Tarayıcı depolama alanı engellenmiş veya dolu olabilir.',
      copied:'Kopyalandı!', copyError:'Tarayıcınız kopyalamayı engelledi.', live:'Canlı yapay zekâ analizi', demo:'SINAV YEDEK ÖRNEĞİ — ÖNCEDEN HAZIRLANMIŞ, CANLI YAPAY ZEKÂ DEĞİL',
      analysisComplete:'Analiz tamamlandı.', analysisStarted:'Konuşma Gemini’ye gönderiliyor. Yoğun modeller otomatik olarak yeniden denenebilir.',
      noChat:'Önce iki kişi arasındaki bir konuşmayı yapıştırın.', badServer:'Sunucu okunabilir bir yanıt döndürmedi. PowerShell’i kontrol edin.',
      badAnalysis:'Sunucu eksik bir analiz döndürdü.', analysisFailed:'Analiz başarısız: ',
      sampleLoaded:'Örnek yüklendi. Canlı analiz için Analiz Et’e tıklayın.', demoLoaded:'Örnek gösterim açıldı. API isteği yapılmadı.',
      noHistory:'Henüz kayıt yok. Canlı analizden önce “kaydet” seçeneğini işaretleyin.',
      historySaved:' kayıt', open:'Aç', rename:'Yeniden adlandır', delete:'Sil', confirmDelete:'Bu analizi silmek istiyor musunuz?',
      confirmAll:'Bu tarayıcıda kayıtlı TÜM konuşmaları ve analizleri silmek istiyor musunuz?', renamePrompt:'Analizin adını girin:',
      deletionDone:'Kayıtlı geçmiş tarayıcıdan silindi.', demoName:'Örnek anlaşmazlık (demo)',
      errorLabel:'Hata', confidenceNotice:'Ton etiketleri verilen sözlere dayalı yorumlardır; ölçüm değildir.',
      sampleLabel:'Örnek konuşma',
    }
  };
  const t = k => translations[locale][k] || translations.en[k] || k;
  const svg = name => {
    const ns = 'http://www.w3.org/2000/svg';
    const el = document.createElementNS(ns, 'svg'); el.classList.add('icon');
    const u = document.createElementNS(ns, 'use'); u.setAttribute('href', `#ico-${name}`);
    el.append(u); return el;
  };
  const el = (tag, text = null, cls = '') => {
    const element = document.createElement(tag);
    if (text !== null) element.textContent = String(text);
    if (cls) element.className = cls;
    return element;
  };
  const example = [
    'Ayşe: Dün beni arayacağını söyledin ama aramadın.',
    'Mehmet: Özür dilerim. İşte yoğun bir gündü ve unuttum.',
    'Ayşe: Meşgul olduğunu haber vermeni isterdim. Görmezden gelinmiş hissettim.',
    'Mehmet: Haklısın, sana haber vermeliydim.',
    'Ayşe: Teşekkür ederim. Sadece daha iyi iletişim kurmak istiyorum.',
    'Mehmet: Ben de. Gelecek sefer daha dikkatli olacağım.'
  ].join('\n');
  const demoChat = [
    'Ayse: You promised you would call me yesterday, but you didn’t.',
    'Mehmet: I’m sorry. I had a long day at work and forgot.',
    'Ayse: I wish you had told me. I felt ignored.',
    'Mehmet: I understand. I should have sent a message.'
  ].join('\n');
  const demoEn = {
    summary: 'Ayse feels disappointed that Mehmet did not call as promised. Mehmet apologizes and acknowledges that he could have communicated more clearly.',
    speakers: [
      {name:'Ayse',tone:'Disappointed, direct',key_points:['Expected the promised call.','Wanted advance notice when plans changed.'],evidence:['I wish you had told me. I felt ignored.'],evaluation:'She clearly explains the impact of the missed call without name-calling.',suggestion:'When plans change, a short message would help me feel considered.'},
      {name:'Mehmet',tone:'Apologetic, receptive',key_points:['Says work was demanding.','Accepts responsibility for failing to send an update.'],evidence:['I understand. I should have sent a message.'],evaluation:'He takes responsibility; a specific follow-up plan would make the apology more actionable.',suggestion:'I am sorry I forgot. Next time I will send an update if I am busy.'}
    ], overall:'Both express a desire for better communication. Agreeing on a quick update when plans change could prevent similar misunderstandings.', next_steps:['Agree on a realistic expectation for calls or updates.','Use specific requests rather than assuming intentions.']
  };
  const demoTr = {
    summary:'Ayşe, Mehmet’in söz verdiği hâlde aramamasına kırılıyor. Mehmet özür diliyor ve daha iyi haber verebileceğini kabul ediyor.',
    speakers:[
      {name:'Ayşe',tone:'Kırgın, doğrudan',key_points:['Söz verilen aramayı bekledi.','Plan değişikliğinde haber verilmesini istiyor.'],evidence:['I wish you had told me. I felt ignored.'],evaluation:'Kendisine etkisini açıkça anlatıyor; hakaret etmiyor.',suggestion:'Planlar değiştiğinde kısa bir mesaj atman beni daha değerli hissettirir.'},
      {name:'Mehmet',tone:'Özür dileyen, anlayışlı',key_points:['Yoğun bir iş günü geçirdiğini söylüyor.','Haber vermemiş olmasının sorumluluğunu kabul ediyor.'],evidence:['I understand. I should have sent a message.'],evaluation:'Sorumluluk alıyor; belirli bir sonraki adım eklemek özrü güçlendirebilir.',suggestion:'Unuttuğum için özür dilerim. Bir dahaki sefere yoğunsam mutlaka mesaj atacağım.'}
    ], overall:'İki taraf da daha iyi iletişim istiyor. Planlar değiştiğinde kısa bir haber vermek benzer sorunları önleyebilir.',next_steps:['Arama ve haber verme konusunda gerçekçi bir beklenti belirleyin.','Niyet okumak yerine somut istekleri ifade edin.']
  };

  function setStatus(message = '', state = '') {
    status.textContent = message;
    status.className = message ? `status visible ${state}`.trim() : 'status';
  }
  function updateCount() { $('charCount').textContent = `${chat.value.length.toLocaleString(locale)} / 25,000`; }
  function readHistory() {
    try {
      const val = JSON.parse(localStorage.getItem(storeKey) || '[]');
      return Array.isArray(val) ? val.filter(x => x && x.id && x.data && x.chat).slice(0,maxSaved) : [];
    } catch { return []; }
  }
  function writeHistory(items) {
    try { localStorage.setItem(storeKey, JSON.stringify(items.slice(0,maxSaved))); return true; }
    catch { setStatus(t('saveError'),'error'); return false; }
  }
  function getLabel(item) { return item.title || item.chat.split('\n')[0].replace(/^.{80}.*/,x=>x.slice(0,77)+'…'); }
  function makeSmallButton(text, handler, cls='soft-action') {
    const b=el('button',text,cls); b.type='button'; b.addEventListener('click',handler); return b;
  }
  function renderHistory() {
    const items=readHistory(); historyCount.textContent=`${items.length}${t('historySaved')}`;
    historyList.replaceChildren();
    $('deleteAllBtn').disabled=items.length===0;
    if (!items.length) { historyList.append(el('div',t('noHistory'),'history-empty surface')); return; }
    for (const item of items) {
      const row=el('article',null,'history-entry surface');
      const info=el('div',null,'history-entry-info');
      info.append(el('strong',getLabel(item)),el('time',new Date(item.date).toLocaleString(locale)));
      const actions=el('div',null,'history-actions');
      actions.append(
        makeSmallButton(t('open'),()=>{ chat.value=item.chat; updateCount(); renderResults(item.data,'history'); setStatus(''); $('insights').scrollIntoView({behavior:'smooth'}); }),
        makeSmallButton(t('rename'),()=>{
          const title=window.prompt(t('renamePrompt'), getLabel(item));
          if (title===null || !title.trim()) return;
          const updated=readHistory().map(row=>row.id===item.id?{...row,title:title.trim().slice(0,100)}:row);
          if (writeHistory(updated)) renderHistory();
        }),
        makeSmallButton(t('delete'),()=>{
          if (!window.confirm(t('confirmDelete'))) return;
          if (writeHistory(readHistory().filter(row=>row.id!==item.id))) renderHistory();
        },'soft-action danger-action')
      );
      row.append(info,actions); historyList.append(row);
    }
  }
  function saveHistory(data, chatText) {
    const items=readHistory();
    const entry={id: `${Date.now()}-${Math.random().toString(36).slice(2,8)}`,title:'',date:new Date().toISOString(),chat:chatText,data};
    const saved = writeHistory([entry,...items]);
    if (saved) renderHistory();
    return saved;
  }
  function makePanel(title, cls='surface') {
    const panel=el('article',null,cls);
    const heading=el('div',null,'result-heading'); heading.append(el('h3',title),el('span','✦','tiny-ornament'));
    panel.append(heading); return panel;
  }
  function addList(target,arr) {
    const ul=el('ul'); for(const val of arr||[]) ul.append(el('li',val)); target.append(ul);
  }
  function readableAnalysis(data) {
    const lines=['Nique — Conversation analysis','',t('summaryTitle'),data.summary,''];
    for (const speaker of data.speakers) {
      lines.push(speaker.name,`Tone: ${speaker.tone}`,t('pointsTitle'),...(speaker.key_points||[]).map(x=>`• ${x}`));
      if(speaker.evidence?.length) lines.push(t('evidenceTitle'),...speaker.evidence.map(x=>`“${x}”`));
      lines.push(t('evaluationTitle'),speaker.evaluation);
      if(speaker.suggestion) lines.push(t('improveTitle'),speaker.suggestion);
      lines.push('');
    }
    lines.push(t('perspectiveTitle'),data.overall);
    if(data.next_steps?.length) lines.push('',t('stepsTitle'),...data.next_steps.map(x=>`• ${x}`));
    return lines.join('\n');
  }
  function renderResults(data, source='live') {
    active={data,source};
    const wrapper=el('div',null,'result-stack');
    const mode=el('div',source==='demo'?t('demo'):source==='history'?t('saved'):t('live'),`source-badge ${source==='demo'?'is-demo':''}`);
    wrapper.append(mode);
    const summary=makePanel(t('summaryTitle'),'result-summary surface');
    summary.append(el('p',data.summary)); wrapper.append(summary);
    const people=el('div',null,'result-persons');
    data.speakers.forEach(s=>{
      const box=el('article',null,'result-person surface');
      box.append(el('h3',s.name),el('span',s.tone,'tone-chip'),el('p',t('confidenceNotice'),'tone-caution'));
      box.append(el('h4',t('pointsTitle'))); addList(box,s.key_points);
      box.append(el('h4',t('evidenceTitle')));
      if(Array.isArray(s.evidence)&&s.evidence.length) {
        const quotes=el('div',null,'evidence-list');
        s.evidence.slice(0,3).forEach(q=>quotes.append(el('blockquote',`“${q}”`)));
        box.append(quotes);
      } else box.append(el('p',t('noEvidence'),'muted-text'));
      box.append(el('h4',t('evaluationTitle')),el('p',s.evaluation));
      box.append(el('h4',t('improveTitle')),el('p',s.suggestion||t('noRewrite'),'rewrite-box'));
      people.append(box);
    });
    wrapper.append(people);
    const overview=makePanel(t('perspectiveTitle'),'result-overall surface');
    overview.append(el('p',data.overall));
    if(Array.isArray(data.next_steps)&&data.next_steps.length){overview.append(el('h4',t('stepsTitle')));addList(overview,data.next_steps);}
    wrapper.append(overview);
    const actions=el('div',null,'result-actions');
    actions.append(makeSmallButton(t('copy'),async()=>{
      try { await navigator.clipboard.writeText(readableAnalysis(data)); setStatus(t('copied'),'success'); }
      catch { setStatus(t('copyError'),'error'); }
    },'soft-action'));
    actions.append(makeSmallButton(t('print'),()=>window.print(),'liquid-button print-action'));
    wrapper.append(actions);
    out.replaceChildren(wrapper);
    resultPill.textContent=source==='demo'?t('demo'):source==='history'?t('saved'):t('analysisComplete');
  }
  function refreshTranslations() {
    document.documentElement.lang=locale;
    for (const element of document.querySelectorAll('[data-i18n]')) {
      const key=element.dataset.i18n;
      if(translations[locale][key]) element.textContent=translations[locale][key];
    }
    for(const element of document.querySelectorAll('[data-i18n-placeholder]')) element.placeholder=t(element.dataset.i18nPlaceholder);
    $('todayDate').textContent=new Intl.DateTimeFormat(locale,{month:'short',day:'numeric',year:'numeric'}).format(new Date());
    updateCount();
    renderHistory();
    if (active) renderResults(active.source==='demo' ? (locale==='tr'?demoTr:demoEn) : active.data, active.source);
  }
  async function analyze() {
    if(isBusy) return;
    const text=chat.value.trim();
    if (!text){setStatus(t('noChat'),'error');chat.focus();return;}
    if(text.length>25000){setStatus('Max 25,000 characters.','error');return;}
    isBusy=true;go.disabled=true;analyzeLabel.textContent=t('loadingButton');
    setStatus(t('analysisStarted'),'loading');
    try {
      const response=await fetch('/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat:text,language:outputLanguage.value})});
      const raw=await response.text(); let data;
      try { data=JSON.parse(raw); } catch { throw new Error(t('badServer')); }
      if(!response.ok) throw new Error(data.error||`HTTP ${response.status}`);
      if(!data||typeof data.summary!=='string'||!Array.isArray(data.speakers)||data.speakers.length!==2||typeof data.overall!=='string') throw new Error(t('badAnalysis'));
      renderResults(data,'live');
      if(saveConsent.checked && saveHistory(data,text)) setStatus(`${t('analysisComplete')} ${t('saved')}`,'success');
      else setStatus(t('analysisComplete'),'success');
      $('insights').scrollIntoView({behavior:'smooth',block:'start'});
    } catch (error) {
  console.error("Nique analysis request failed:", error);

  const networkError =
    error instanceof TypeError &&
    /failed to fetch|networkerror|load failed/i.test(
      error.message
    );

  if (networkError) {
    setStatus(
      locale === "tr"
        ? "Nique sunucusuna bağlanılamadı. PowerShell'de node server.js komutunun çalıştığını kontrol edin. Sayfayı http://localhost:3000 adresinden açın."
        : "Cannot contact the Nique server. Make sure node server.js is running in PowerShell and open http://localhost:3000.",
      "error"
    );
  } else {
    setStatus(t("analysisFailed") + error.message, "error");
  }
}
    finally {isBusy=false;go.disabled=false;analyzeLabel.textContent=t('analyzeButton');}
  }
  chat.addEventListener('input',()=>{updateCount();if(status.classList.contains('error'))setStatus();});
  $('sampleBtn').addEventListener('click',()=>{chat.value=example;updateCount();setStatus(t('sampleLoaded'));chat.focus();});
  $('clearBtn').addEventListener('click',()=>{chat.value='';updateCount();setStatus();chat.focus();});
  $('offlineDemoBtn').addEventListener('click',()=>{
    const data=locale==='tr'?demoTr:demoEn;
    chat.value=demoChat;updateCount();renderResults(data,'demo');setStatus(t('demoLoaded'),'success');
    $('insights').scrollIntoView({behavior:'smooth',block:'start'});
  });
  $('deleteAllBtn').addEventListener('click',()=>{
    if(!window.confirm(t('confirmAll')))return;
    if(writeHistory([])){renderHistory();setStatus(t('deletionDone'),'success');}
  });
  languageSelect.addEventListener('change',()=>{locale=languageSelect.value==='tr'?'tr':'en';refreshTranslations();});
  go.addEventListener('click',analyze);
  $('year').textContent=String(new Date().getFullYear());
  document.querySelectorAll('.side-nav .nav-item').forEach(link=>link.addEventListener('click',()=>{
    document.querySelectorAll('.side-nav .nav-item').forEach(n=>n.classList.remove('active')); link.classList.add('active');
  }));
  refreshTranslations();
})();
