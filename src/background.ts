// コンテンツスクリプトからのメッセージをリッスン
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'CREDENTIAL_DETECTED') {
    const keyword = message.keyword;
    console.log(`Background: Detected sensitive keyword: ${keyword} on tab ${sender.tab?.id}`);

    // 拡張機能のアイコンにバッジを表示
    if (sender.tab?.id) {
      chrome.action.setBadgeText({ text: '!', tabId: sender.tab.id });
      chrome.action.setBadgeBackgroundColor({ color: '#FF0000', tabId: sender.tab.id }); // 赤色に設定
      chrome.action.setTitle({ title: `Sensitive keyword "${keyword}" detected!`, tabId: sender.tab.id });
    }
  }
});

console.log('Credential Detector background service worker loaded.');