
/*
  NIQUE COUNSEL — Complete frontend script
  Avatar reactions + continuous 3D scrolling.
  Does not change Gemini, server.js, or /analyze.
*/

(() => {
  'use strict';

  const heroArt = document.querySelector('.hero-art');
  const insights = document.getElementById('insights');
  const output = document.getElementById('out');
  const analyzeButton = document.getElementById('go');
  const status = document.getElementById('status');

  if (!heroArt || !insights || !output || !analyzeButton) {
    console.warn('Nique Counsel: Required page elements are missing.');
    return;
  }

  // AVATAR EXPRESSIONS

  const reactions = {
    fair: {
      en: 'I am listening to both sides.',
      tr: 'İki tarafı da dinliyorum.'
    },
    thoughtful: {
      en: 'Let me consider the wording carefully.',
      tr: 'Sözcükleri dikkatle değerlendirelim.'
    },
    gentle: {
      en: 'A gentler approach may help.',
      tr: 'Daha nazik bir yaklaşım yardımcı olabilir.'
    },
    sassy: {
      en: 'A little attitude, but still fair.',
      tr: 'Biraz tavır, ama yine de tarafsız.'
    },
    happy: {
      en: 'A constructive moment worth noticing!',
      tr: 'Olumlu bir iletişim anı!'
    },
    concerned: {
      en: 'This exchange may need extra care.',
      tr: 'Bu konuşma daha fazla özen gerektirebilir.'
    },
    serious: {
      en: 'Let us take this communication pattern seriously.',
      tr: 'Bu iletişim biçimini ciddiye alalım.'
    },
    skeptical: {
      en: 'Some wording deserves a closer look.',
      tr: 'Bazı ifadeleri daha dikkatli inceleyelim.'
    },
    curious: {
      en: 'More context could change the interpretation.',
      tr: 'Daha fazla bağlam yorumu değiştirebilir.'
    }
  };

  const titles = {
    fair: ['Fair & thoughtful', 'Tarafsız ve düşünceli'],
    thoughtful: ['Thinking it through', 'Dikkatle düşünüyor'],
    gentle: ['Gentle', 'Nazik'],
    sassy: ['Playfully sassy', 'Şakacı'],
    happy: ['Encouraged', 'Olumlu'],
    concerned: ['Concerned', 'Endişeli'],
    serious: ['Serious', 'Ciddi'],
    skeptical: ['Questioning', 'Sorgulayıcı'],
    curious: ['Curious', 'Meraklı']
  };

  const language = () =>
    document.documentElement.lang === 'tr' ? 'tr' : 'en';

  let automaticMood = 'fair';
  let selectedMood = 'auto';

  // CREATE HOMEPAGE AVATAR

  heroArt.innerHTML = `
    <div class="counsel-hero-frame">
      <div
        class="counsel-face"
        data-mood="fair"
        role="img"
        aria-label="Nique Counsel: fair expression">
      </div>

      <span class="counsel-sparkle" aria-hidden="true">
        ✦
      </span>
    </div>

    <div class="counsel-hero-name">
      Nique Counsel
      <span aria-hidden="true">⚖</span>
    </div>
  `;

  // CREATE AVATAR PANEL FOR RESULTS

  const panel = document.createElement('section');

  panel.className = 'counsel-result-panel';

  panel.setAttribute(
    'aria-label',
    'Nique Counsel expressions'
  );

  panel.innerHTML = `
    <div
      class="counsel-result-avatar counsel-face"
      data-mood="fair"
      role="img"
      aria-label="Nique Counsel: fair expression">
    </div>

    <div class="counsel-result-copy">

      <div class="counsel-eyebrow">
        ✦ NIQUE COUNSEL · ILLUSTRATED GUIDE
      </div>

      <strong id="counselMoodText">
        Fair & thoughtful
      </strong>

      <p id="counselMessage">
        I am listening to both sides.
      </p>

      <small id="counselDisclaimer">
        An illustrated reaction, not a legal judgment.
      </small>

      <label
        class="counsel-picker-label"
        for="counselMoodSelect">

        <span id="counselPickerText">
          Preview expression:
        </span>

        <select
          id="counselMoodSelect"
          aria-label="Choose an avatar expression">

          <option value="auto">Auto from analysis</option>
          <option value="fair">Fair</option>
          <option value="thoughtful">Thoughtful</option>
          <option value="gentle">Gentle</option>
          <option value="sassy">Sassy</option>
          <option value="happy">Happy</option>
          <option value="concerned">Concerned</option>
          <option value="serious">Serious</option>
          <option value="skeptical">Skeptical</option>
          <option value="curious">Curious</option>

        </select>

      </label>
    </div>
  `;

  insights.insertBefore(panel, output);

  const picker = document.getElementById('counselMoodSelect');
  const pickerText = document.getElementById('counselPickerText');
  const moodText = document.getElementById('counselMoodText');
  const message = document.getElementById('counselMessage');
  const disclaimer = document.getElementById('counselDisclaimer');

  // CHANGE FACIAL EXPRESSION

  function showMood(mood) {

    if (!reactions[mood]) mood = 'fair';

    document.querySelectorAll('.counsel-face')
      .forEach(face => {

        face.dataset.mood = mood;

        face.setAttribute(
          'aria-label',
          `Nique Counsel: ${mood} expression`
        );
      });

    const tr = language() === 'tr';

    moodText.textContent =
      titles[mood][tr ? 1 : 0];

    message.textContent =
      reactions[mood][tr ? 'tr' : 'en'];

    disclaimer.textContent = tr
      ? 'Bu bir karakter yorumudur; hukuki hüküm veya kişilerin niyetlerine dair kesin bilgi değildir.'
      : 'An illustrated reaction, not a legal judgment or proof of anyone’s intentions.';

    pickerText.textContent = tr
      ? 'İfadeyi önizle:'
      : 'Preview expression:';

    // Animate expression change

    panel.classList.remove('counsel-pop');

    void panel.offsetWidth;

    panel.classList.add('counsel-pop');
  }

  // DETECT MOOD FROM AI ANALYSIS

  function inferMood() {

    const tones = [
      ...output.querySelectorAll('.tone-chip')
    ]
      .map(el => (el.textContent || '').toLowerCase())
      .join(' ');

    const summary = (
      output.querySelector('.result-summary p')
        ?.textContent || ''
    ).toLowerCase();

    const words = `${tones} ${summary}`;

    // Serious communication concerns

    if (
      /threat|intimidat|harass|abus|tehdit|hakaret|şiddet|saldır/.test(words)
    ) {
      return 'serious';
    }

    // Emotional distress

    if (
      /sad|hurt|anxious|distress|worried|disappoint|üzgün|kırgın|kaygılı|endiş/.test(words)
    ) {
      return 'concerned';
    }

    // Sarcasm

    if (
      /sarcastic|sarcasm|mocking|alaycı|iğneleyici/.test(words)
    ) {
      return 'skeptical';
    }

    // Anger

    if (
      /angry|aggressive|hostile|furious|öfkeli|kızgın|saldırgan/.test(words)
    ) {
      return 'serious';
    }

    // Supportive language

    if (
      /apologetic|supportive|warm|reassuring|understanding|özür|destekleyici|anlayışlı/.test(tones)
    ) {
      return 'gentle';
    }

    // Positive language

    if (
      /positive|cheerful|happy|joyful|mutlu|neşeli|olumlu/.test(tones)
    ) {
      return 'happy';
    }

    // Defensive or uncertain communication

    if (
      /defensive|frustrat|uncertain|hesitant|savunmacı|gergin|kararsız/.test(tones)
    ) {
      return 'thoughtful';
    }

    return 'fair';
  }

  // UPDATE AVATAR AFTER ANALYSIS

  function syncToAnalysis() {

    if (!output.querySelector('.result-stack')) {
      return;
    }

    automaticMood = inferMood();

    if (selectedMood === 'auto') {
      showMood(automaticMood);
    }
  }

  // MANUAL EXPRESSION SELECTION

  picker.addEventListener('change', () => {

    selectedMood = picker.value;

    showMood(
      selectedMood === 'auto'
        ? automaticMood
        : selectedMood
    );
  });

  // THINKING EXPRESSION WHEN ANALYSIS STARTS

  analyzeButton.addEventListener('click', () => {

    const chat = document.getElementById('chat');

    if (
      chat?.value.trim() &&
      selectedMood === 'auto'
    ) {
      showMood('thoughtful');
    }
  });

  // ERROR REACTION

  if (status) {

    new MutationObserver(() => {

      if (
        status.classList.contains('error') &&
        selectedMood === 'auto'
      ) {
        showMood('concerned');
      }

    }).observe(status, {
      attributes: true,
      attributeFilter: ['class']
    });
  }

  // LANGUAGE SUPPORT

  document.getElementById('languageSelect')
    ?.addEventListener('change', () => {

      showMood(
        selectedMood === 'auto'
          ? automaticMood
          : selectedMood
      );
    });

  // ========================================
  // CONTINUOUS 3D SCROLLING SYSTEM
  // ========================================

  const motionPreference = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  const scrollCards = new Set();

  let framePending = false;

  // Add the necessary 3D styles automatically

  const motionStyles = document.createElement('style');

  motionStyles.id = 'nique-scroll-depth-styles';

  motionStyles.textContent = `
    .nique-scroll-card {

      --nique-y: 0px;
      --nique-x-angle: 0deg;
      --nique-y-angle: 0deg;
      --nique-scale: 1;
      --nique-opacity: 1;

      transform:
        perspective(1100px)
        translate3d(0, var(--nique-y), 0)
        rotateX(var(--nique-x-angle))
        rotateY(var(--nique-y-angle))
        scale(var(--nique-scale));

      transform-origin: center top;

      backface-visibility: hidden;

      opacity: var(--nique-opacity);

      transition:
        transform 130ms ease-out,
        opacity 130ms ease-out;
    }

    .nique-scroll-card.feature-card:hover {

      transform:
        perspective(1100px)
        translate3d(0, -8px, 12px)
        rotateX(3deg)
        scale(1.02);
    }

    @media (prefers-reduced-motion: reduce) {

      .nique-scroll-card {
        opacity: 1 !important;
        transform: none !important;
        transition: none !important;
      }

    }
  `;

  document.head.appendChild(motionStyles);

  // REGISTER CARDS FOR 3D SCROLLING

  function attachScrollCards() {

    document.querySelectorAll(
      '.feature-card, .studio-card, .how-card, ' +
      '.history-section, .privacy-section, ' +
      '.counsel-result-panel, ' +
      '.result-summary, .result-person, .result-overall'
    ).forEach(card => {

      if (scrollCards.has(card)) return;

      scrollCards.add(card);

      // Remove old one-time animation classes

      card.classList.remove(
        'nique-3d-reveal',
        'nique-in-view'
      );

      card.classList.add('nique-scroll-card');
    });

    // Remove detached cards from memory

    for (const card of scrollCards) {

      if (!card.isConnected) {
        scrollCards.delete(card);
      }
    }
  }

  // CALCULATE 3D DEPTH FROM SCROLL POSITION

  function updateScrollDepth() {

    framePending = false;

    if (motionPreference.matches) return;

    const viewport = Math.max(
      window.innerHeight,
      1
    );

    const isMobile = window.innerWidth <= 690;

    const start = viewport * 0.96;

    const travel = viewport * 0.72;

    let index = 0;

    for (const card of scrollCards) {

      const top = card.getBoundingClientRect().top;

      const progress = Math.max(
        0,
        Math.min(
          1,
          (start - top) / travel
        )
      );

      const remaining = 1 - progress;

      const direction =
        index % 2 === 0 ? -1 : 1;

      index++;

      // Vertical floating movement

      card.style.setProperty(
        '--nique-y',
        `${(remaining * (isMobile ? 24 : 65)).toFixed(1)}px`
      );

      // Forward/backward 3D tilt

      card.style.setProperty(
        '--nique-x-angle',
        `${(remaining * (isMobile ? 5 : 13)).toFixed(2)}deg`
      );

      // Slight alternating sideways tilt

      card.style.setProperty(
        '--nique-y-angle',
        `${(remaining * (isMobile ? 2 : 5) * direction).toFixed(2)}deg`
      );

      // Scale toward the viewer

      card.style.setProperty(
        '--nique-scale',
        (
          1 - remaining * (isMobile ? 0.035 : 0.075)
        ).toFixed(3)
      );

      // Fade smoothly into full visibility

      card.style.setProperty(
        '--nique-opacity',
        (1 - remaining * 0.24).toFixed(3)
      );
    }
  }

  // PERFORMANCE-FRIENDLY SCROLL UPDATES

  function scheduleDepth() {

    if (
      framePending ||
      motionPreference.matches
    ) {
      return;
    }

    framePending = true;

    window.requestAnimationFrame(
      updateScrollDepth
    );
  }

  // ACTIVATE 3D SCROLLING

  attachScrollCards();

  scheduleDepth();

  window.addEventListener(
    'scroll',
    scheduleDepth,
    { passive: true }
  );

  window.addEventListener(
    'resize',
    scheduleDepth
  );

  // WATCH FOR NEW AI RESULTS

  new MutationObserver(() => {

    syncToAnalysis();

    attachScrollCards();

    scheduleDepth();

  }).observe(output, {
    childList: true,
    subtree: false
  });

  // WATCH HISTORY UPDATES

  const historyList = document.getElementById(
    'historyList'
  );

  if (historyList) {

    new MutationObserver(() => {

      attachScrollCards();

      scheduleDepth();

    }).observe(historyList, {
      childList: true
    });
  }

  // ACCESSIBILITY: RESPECT REDUCED MOTION

  motionPreference.addEventListener?.(
    'change',
    () => {

      if (!motionPreference.matches) {
        scheduleDepth();
      }
    }
  );

  // INITIALIZE AVATAR

  showMood('fair');

  syncToAnalysis();

})();
