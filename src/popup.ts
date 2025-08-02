// 初期化処理
document.addEventListener("DOMContentLoaded", () => {
  const alertWordInput = document.getElementById("alert-word") as HTMLInputElement | null;
  const addWordButton = document.getElementById("add-word");
  const wordList = document.getElementById("word-list");

  // ストレージから単語リストを取得して表示
  chrome.storage.sync.get({ alertWords: [] }, (data) => {
    data.alertWords.forEach((word: string) => addWordToList(word));
  });

  // 単語をリストに追加する関数
  const addWordToList = (word: string) => {
    const li = document.createElement("li");
    li.textContent = word;
    if (wordList) {
      wordList.appendChild(li);
    }
  };

  // ボタンがクリックされたときの処理
  if (addWordButton && alertWordInput) {
    addWordButton.addEventListener("click", () => {
      const newWord = alertWordInput.value.trim();
      console.log(`Adding new word: ${newWord}`);
      if (newWord) {
        // ストレージに単語を保存
        chrome.storage.sync.get({ alertWords: [] }, (data) => {
          console.log(`Current alertWords: ${data.alertWords}`);
          const updatedWords = [...data.alertWords, newWord];
          chrome.storage.sync.set({ alertWords: updatedWords }, () => {
            addWordToList(newWord);
            alertWordInput.value = ""; // 入力フィールドをクリア
          });
        });
      }
    });
  }
});
