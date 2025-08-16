const initials = new Set()

// 初期化処理
document.addEventListener("DOMContentLoaded", () => {
  const alertWordInput = document.getElementById("alert-word") as HTMLInputElement | null;
  const addWordButton = document.getElementById("add-word");
  const wordList = document.getElementById("word-list");

  // ストレージから単語リストを取得して表示
  chrome.storage.sync.get({ alertWords: [] }, (data) => {
    // Merge initial keywords with stored alert words, avoiding duplicates
    const mergedWords = [...new Set([...initials, ...data.alertWords])];

    console.log(`Merged keywords: ${mergedWords}`);

    // Update storage with the merged list
    chrome.storage.sync.set({ alertWords: mergedWords }, () => {
      mergedWords.forEach((word: string) => addWordToList(word));
    });
  });

  // 単語をリストに追加する関数
  const addWordToList = (word: string) => {
    const li = document.createElement("li");
    li.textContent = word;

    // Create a "Remove" button
    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.style.marginLeft = "10px";
    removeButton.style.backgroundColor = "#dc3545";
    removeButton.style.color = "white";
    removeButton.style.border = "none";
    removeButton.style.borderRadius = "4px";
    removeButton.style.padding = "5px 10px";
    removeButton.style.cursor = "pointer";

    // Add click event to remove the word
    removeButton.addEventListener("click", () => {
      chrome.storage.sync.get({ alertWords: [] }, (data) => {
        const updatedWords = data.alertWords.filter((w: string) => w !== word);
        chrome.storage.sync.set({ alertWords: updatedWords }, () => {
          li.remove(); // Remove the word from the UI
          console.log(`Removed word: ${word}`);
        });
      });
    });

    li.appendChild(removeButton);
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
          const updatedWords = [...new Set([...data.alertWords, newWord])];
          chrome.storage.sync.set({ alertWords: updatedWords }, () => {
            addWordToList(newWord);
            alertWordInput.value = ""; // 入力フィールドをクリア
          });
        });
      }
    });
  }
});
