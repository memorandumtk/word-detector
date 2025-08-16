const SENSITIVE_KEYWORDS = ["email", "password", "key", "token", "api"];

function checkSensitiveInput(value: string): boolean {
  return SENSITIVE_KEYWORDS.some(keyword =>
    value.toLowerCase().includes(keyword)
  );
}

function handleInput(event: Event) {
  const target = event.target as HTMLInputElement | HTMLTextAreaElement;
  if (!target) return;
  if (checkSensitiveInput(target.value)) {
    alert("警告: 資格情報と思われる内容が入力されています。");
  }
}

function addListeners() {
  const inputs = document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    'input[type="text"], input[type="password"], textarea'
  );
  inputs.forEach(input => {
    input.addEventListener("input", handleInput);
  });
}

// ページ動的生成にも対応
const observer = new MutationObserver(addListeners);
observer.observe(document.body, { childList: true, subtree: true });

addListeners();
