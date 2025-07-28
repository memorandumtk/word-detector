console.log('Credential Detector content script loaded.');

const keywords = ['email', 'pass', 'key', 'token', 'code', 'credential'];

function checkInputValue(value: string) {
  const lowerValue = value.toLowerCase();
  return keywords.find(keyword => lowerValue.includes(keyword));
}

function showWarning(message: string) {
  if (document.getElementById('credential-warning-popup')) return;

  const warning = document.createElement('div');
  warning.id = 'credential-warning-popup';
  warning.innerText = message;
  warning.style.position = 'fixed';
  warning.style.bottom = '10px';
  warning.style.right = '10px';
  warning.style.padding = '10px 15px';
  warning.style.backgroundColor = 'red';
  warning.style.color = 'white';
  warning.style.fontSize = '14px';
  warning.style.borderRadius = '8px';
  warning.style.zIndex = '9999';

  document.body.appendChild(warning);
  console.warn(`Credential Detector: ${message}`);

  setTimeout(() => {
    warning.remove();
  }, 5000);
}

function handleInputEvent(e: Event) {
  const target = e.target as HTMLInputElement | HTMLTextAreaElement;
  if (!target || !target.value) return;

  const detected = checkInputValue(target.value)

  if (detected) {
    showWarning(`⚠️ "${detected}" が入力中のフィールドから検出されました!`);
  }
}

function initListeners() {
  const inputs = document.querySelectorAll('input, textarea');
  inputs.forEach(input => {
    input.addEventListener('input', handleInputEvent);
  });
}

initListeners();

// ページに動的に追加されるinput/textareaにも対応
const observer = new MutationObserver(() => {
  initListeners();
});
observer.observe(document.body, { childList: true, subtree: true });
