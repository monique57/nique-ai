(() => {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    const chat = document.getElementById('chat');
    if (!chat || document.getElementById('nique-image-import')) return;
    const frame = chat.closest('.chat-textarea-frame') || chat.parentElement;
    const panel = document.createElement('section');
    panel.id = 'nique-image-import';
    panel.innerHTML = `
      <div class="nique-image-heading">📷 Read chat screenshots <span>New · 1–4 images</span></div>
      <label class="nique-image-drop" for="nique-image-files">Select screenshots (PNG, JPG, WebP)</label>
      <input id="nique-image-files" type="file" accept="image/png,image/jpeg,image/webp" multiple />
      <div id="nique-image-selection" class="nique-image-filelist" aria-live="polite">No screenshots selected</div>
      <label class="nique-image-consent"><input id="nique-image-consent" type="checkbox" />
        I understand these images will be sent to Google Gemini to extract text. I have considered the privacy of everyone in the conversation.</label>
      <button id="nique-image-read" class="nique-image-button" type="button">Extract conversation text</button>
      <p id="nique-image-notice" role="status" aria-live="polite" class="nique-image-notice">Review and correct extracted text and speaker names before clicking Analyze. Nique does not save uploaded image files.</p>`;
    frame.insertAdjacentElement('beforebegin', panel);

    const filesInput = document.getElementById('nique-image-files');
    const selection = document.getElementById('nique-image-selection');
    const consent = document.getElementById('nique-image-consent');
    const button = document.getElementById('nique-image-read');
    const notice = document.getElementById('nique-image-notice');
    const saved = document.getElementById('saveConsent');
    let busy = false;
    const tr = () => document.getElementById('languageSelect')?.value === 'tr';
    function status(message, error = false) {
      notice.textContent = message;
      notice.classList.toggle('is-error', Boolean(error));
    }
    filesInput.addEventListener('change', () => {
      const files = Array.from(filesInput.files || []);
      selection.textContent = files.length ? files.map(x => x.name).join(' · ') : 'No screenshots selected';
    });
    function toBase64(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(',')[1]);
        reader.onerror = () => reject(new Error('Could not read ' + file.name));
        reader.readAsDataURL(file);
      });
    }
    button.addEventListener('click', async () => {
      if (busy) return;
      const files = Array.from(filesInput.files || []);
      if (!files.length || files.length > 4) return status('Select 1–4 screenshots.', true);
      if (!consent.checked) return status('Please read and tick the privacy acknowledgement first.', true);
      const supported = ['image/png', 'image/jpeg', 'image/webp'];
      if (files.some(f => !supported.includes(f.type) || f.size > 2 * 1024 * 1024 || f.size === 0)) {
        return status('Screenshots must be PNG/JPG/WebP and up to 2 MB each. Crop or compress larger images.', true);
      }
      if (files.reduce((n, f) => n + f.size, 0) > 7 * 1024 * 1024) {
        return status('Maximum combined image size is 7 MB.', true);
      }
      busy = true; button.disabled = true;
      status(tr() ? 'Ekran görüntüleri okunuyor…' : 'Reading screenshots with Gemini…');
      try {
        const images = await Promise.all(files.map(async f => ({ mimeType: f.type, data: await toBase64(f) })));
        const response = await fetch('/extract-screenshots', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ images })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.text) throw new Error(data.error || `Extraction failed (HTTP ${response.status})`);
        const original = chat.value.trim();
        const text = original ? original + '\n' + String(data.text).trim() : String(data.text).trim();
        if (text.length > 25000) throw new Error('Extracted text exceeds the 25,000-character limit. Use fewer screenshots.');
        chat.value = text;
        chat.dispatchEvent(new Event('input', { bubbles: true }));
        if (saved) saved.checked = false; // Private chats must not save by default.
        filesInput.value = '';
        selection.textContent = 'Images cleared from the upload control';
        consent.checked = false;
        status(tr() ? 'Metin eklendi. Kişileri, mesaj sırasını ve okunamayan kısımları kontrol edin; sonra Analiz Et’e basın.' :
          'Text extracted. IMPORTANT: verify speaker names, message order and unreadable parts, then click Analyze.');
        chat.focus();
      } catch (error) {
        status(error.message || 'Could not extract screenshots.', true);
      } finally {
        busy = false; button.disabled = false;
      }
    });
  });
})();
