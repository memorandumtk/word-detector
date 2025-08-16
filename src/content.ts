// Initial words for detection
const initialWords = ['email', 'pass', 'key', 'token', 'code', 'credential']; // Use an array instead of a Set

// Initialize chrome.storage only once
chrome.storage.sync.get({ isCCInitialized: false }, (data) => {
  if (!data.isCCInitialized) {
    // Set initial words to alertWords in chrome.storage.sync
    chrome.storage.sync.set({ alertWords: initialWords }, () => {
      console.log('Initial alert words set:', initialWords);
    });

    // Mark as initialized
    chrome.storage.sync.set({ isCCInitialized: true }, () => {
      console.log('Extension initialized for the first time.');
    });
  } else {
    console.log('Extension already initialized.');
  }
});

// Rest of your code
const keywords = new Set<string>();
console.log('Credential Detector content script loaded.');

// Track words that have already triggered a warning
const warnedWords = new Set<string>();

// ストレージからキーワードを取得して更新
function updateKeywords() {
  chrome.storage.sync.get({ alertWords: [] as string[] }, (data) => {
    console.log('storage value:', data.alertWords);
    keywords.clear(); // Clear existing keywords
    data.alertWords.forEach((word: string) => {
      keywords.add(word);
    });
    console.log('Updated keywords:', keywords);
  });
}

function checkInputValue(value: string): string | null {
  const lowerValue = value.toLowerCase();
  for (const keyword of keywords) {
    if (lowerValue.includes(keyword)) {
      return keyword; // Return the first keyword found in the value
    }
  }
  return null; // Return null if no keyword is found
}

function showWarning(message: string, keyword: string) {
  const warningId = `credential-warning-popup-${keyword}`;
  if (document.getElementById(warningId)) return; // Prevent duplicate warnings for the same keyword

  const warning = document.createElement('div');
  warning.id = warningId;
  warning.style.position = 'fixed';
  warning.style.bottom = `${10 + warnedWords.size * 50}px`; // Offset each warning vertically
  warning.style.right = '10px';
  warning.style.padding = '10px 15px';
  warning.style.backgroundColor = 'red';
  warning.style.color = 'white';
  warning.style.fontSize = '14px';
  warning.style.borderRadius = '8px';
  warning.style.zIndex = '9999';

  // Add the warning message
  const messageText = document.createElement('span');
  messageText.innerText = message;
  warning.appendChild(messageText);

  // Add the "Remove" button as an "X" icon
  const removeButton = document.createElement('button');
  removeButton.innerText = '✖'; // Use the "X" icon
  removeButton.style.marginLeft = '10px';
  removeButton.style.padding = '5px';
  removeButton.style.backgroundColor = 'transparent';
  removeButton.style.color = 'white';
  removeButton.style.border = 'none';
  removeButton.style.fontSize = '16px';
  removeButton.style.cursor = 'pointer';

  // Add click event to remove the warning
  removeButton.addEventListener('click', () => {
    removeWarning(warningId);
  });

  warning.appendChild(removeButton);

  document.body.appendChild(warning);
  console.warn(`Credential Detector: ${message}`);

}

// Function to remove the warning
function removeWarning(warningId: string) {
  const warningElement = document.getElementById(warningId);
  if (warningElement) {
    warningElement.remove();
    console.log(`Credential Detector: Warning with id "${warningId}" removed.`);
  }
}

// Reset warnedWords when the page is loaded or navigated to
function resetWarnings() {
  warnedWords.clear();
  console.log('Credential Detector: Warnings have been reset.');
}

// Call resetWarnings during initialization
resetWarnings();

function handleInputEvent(e: Event) {
  const target = e.target as HTMLInputElement | HTMLTextAreaElement | HTMLElement;

  // Handle input for standard input/textarea elements
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    if (!target.value) return;

    const detectedKeyword = checkInputValue(target.value);

    if (detectedKeyword && !warnedWords.has(detectedKeyword)) {
      showWarning(`⚠️ "${detectedKeyword}" が入力中のフィールドから検出されました!`, detectedKeyword);
      warnedWords.add(detectedKeyword);
    }
  }

  // Handle input for contenteditable elements
  if (target instanceof HTMLElement && target.isContentEditable) {
    const content = target.innerText.toLowerCase(); // Get the text content of the contenteditable element
    const detectedKeyword = checkInputValue(content);

    if (detectedKeyword && !warnedWords.has(detectedKeyword)) {
      showWarning(`⚠️ "${detectedKeyword}" が入力中のフィールドから検出されました!`, detectedKeyword);
        warnedWords.add(detectedKeyword);
    }
  }
}

function initListeners() {
  // Initialize listeners for input and textarea elements
  // Also include contenteditable elements
  const inputs = document.querySelectorAll('input, textarea, [contenteditable="true"]');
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

// 初期化時にキーワードを更新
updateKeywords();

// ストレージの変更を監視
chrome.storage.onChanged.addListener((changes, namespace) => {
  console.log('Storage changed:', changes);
  if (namespace === 'sync' && changes.alertWords) {
    updateKeywords();
  }
});
