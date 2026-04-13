document.addEventListener('DOMContentLoaded', () => {
    const phraseInput = document.getElementById('phrase-input');
    const addBtn = document.getElementById('add-btn');
    const phraseList = document.getElementById('phrase-list');
    const emptyState = document.getElementById('empty-state');
    const editModeIndicator = document.getElementById('edit-mode-indicator');
    const cancelEditBtn = document.getElementById('cancel-edit');

    const initialPhrases = [
        "好的，沒問題😀👌",
        "親愛的客戶您好😀，感謝您使用外送服務。\n目前正在取餐階段，隨後即刻送餐。由於外送系統會視情況自動調度配送路徑（包含疊單或順風單），您的訂單順序可能因此異動，提醒您可能會遇到以下情況：\n\n關於配送時間：若前一位客戶未出面取餐或未提供正確密碼，我需依規定於該地等候10分鐘，這可能導致您的餐點延遲送達。若造成您的久候，深感抱歉。\n\n關於即時通訊：進入送餐階段後，系統僅允許我與「當前」配送對象聯繫，無法同時與多位客戶對話。我必須完成目前的訂單後，才能再次看見您的訊息，敬請見諒。\n\n關於備註需求：由於系統接單時不會顯示備註，需等到開始配送您的餐點時，系統才會解鎖顯示內容。屆時我可能已前往其他取餐點，距離您的出餐餐廳已有一段路程，無法折返為您索取「餐具、醬料或處理統編」。對於系統機制造成的不便，深感抱歉，請見諒。🙏\n\n感謝您的體諒與支持，祝您平安順心！",
        "你好，餐點已經放在您指定的地點了，再請您幫我按個讚唷👍，感謝，祝您平安😀",
        "感謝，祝您平安😀",
        "你好，我在一樓了😀",
        "你好，屆時四位數密碼(PIN)再麻煩您以簡訊告知了，感謝😀🙏",
        "你好，店家説餐點備妥大約還需要5分鐘，請稍候，感謝😀",
        "親愛的客戶您好😀，感謝您使用外送服務。\n因為系統接單時不會顯示客戶備註，只有當開始送餐時才會顯示，所以未能及時幫您向店家索取餐具，對於造成您的不便深感抱歉，請見諒。🙏",
        "親愛的客戶您好😀，感謝您使用外送服務。\n首先，對於這次餐點送達的延遲，真的感到非常抱歉。我能理解您等待的心情，尤其是當您期待一頓美味的餐點時，卻因為延誤而感到不滿，這完全可以理解，也非常抱歉讓您有這樣的體驗。\n\n請您相信，作為外送員，我絕對沒有任何拖延訂單的動機。相反的，我希望能夠快速且準確地將餐點送達，這樣才能接到更多訂單，增加收入，同時也讓顧客滿意。然而，有些延遲的情況其實不在我的掌控之中，例如店家可能因為訂單較多導致出餐時間延長，或是因為距離與配送路線的安排，使得訂單被轉派給不同的外送員，進而影響了送達時間。這些因素常常讓我也感到無奈，但我一直盡我所能，確保每一份餐點都能以最快的速度、安全地送達到您手中。\n\n對於這次的延誤，我深感遺憾，因為我理解每一份訂單都是您對我們的信任，而我也一直希望能夠讓每位顧客都感受到我的用心與努力。\n\n最後，請允許我再次向您誠摯道歉，並感謝您的耐心與體諒。希望未來能有機會為您提供更順暢、更愉快的服務，祝您一切順心，用餐愉快！\n\n謝謝您的支持與理解。！",
        "親愛的客戶您好😀，感謝您使用外送服務。關於您提出更改送餐地址的需求，非常抱歉我無法配合更改。\n主要原因有二：\n\n第一，我身上尚有其他顧客的餐點，必須按照系統規劃的路線準時送達。\n第二，若前往您更改後的地址，來回所需的時間較多，會影響後續顧客的送餐時效，且我無法在途中主動聯繫他們說明延誤原因，對其他顧客並不公平。\n\n建議您若方便的話，可考慮請親友協助代領。\n謝謝您的體諒與配合，祝您一切平安順心！"
    ];

    let phrases = JSON.parse(localStorage.getItem('phrases'));
    
    // If no phrases are stored, use the initial ones
    if (!phrases || phrases.length === 0) {
        phrases = initialPhrases;
        saveToLocalStorage();
    }
    let isEditing = false;
    let editIndex = null;
    let draggedItemIndex = null;

    // --- Core Functions ---

    function saveToLocalStorage() {
        localStorage.setItem('phrases', JSON.stringify(phrases));
    }

    function renderPhrases() {
        phraseList.innerHTML = '';

        if (phrases.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');

            phrases.forEach((phrase, index) => {
                const li = document.createElement('li');
                li.className = 'phrase-item';
                li.draggable = true;
                li.dataset.index = index;

                li.innerHTML = `
                    <div class="drag-handle">⠿</div>
                    <div class="phrase-content">${escapeHTML(phrase)}</div>
                    <div class="actions">
                        <button class="action-btn copy-btn" data-index="${index}" title="快速複製">複製</button>
                        <button class="action-btn edit-btn" data-index="${index}">編輯</button>
                        <button class="action-btn delete-btn" data-index="${index}">刪除</button>
                    </div>
                `;

                // Drag Events
                li.addEventListener('dragstart', handleDragStart);
                li.addEventListener('dragover', handleDragOver);
                li.addEventListener('drop', handleDrop);
                li.addEventListener('dragend', handleDragEnd);

                phraseList.appendChild(li);
            });
        }

        attachButtonListeners();
    }

    function attachButtonListeners() {
        // Edit buttons
        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                startEditing(index);
            });
        });

        // Delete buttons
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                deletePhrase(index);
            });
        });

        // Copy buttons
        document.querySelectorAll('.copy-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const index = parseInt(e.currentTarget.dataset.index);
                copyToClipboard(index, e.currentTarget);
            });
        });
    }

    // --- Drag and Drop Handlers ---

    function handleDragStart(e) {
        draggedItemIndex = parseInt(this.dataset.index);
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        // Required for Firefox
        e.dataTransfer.setData('text/plain', draggedItemIndex);
    }

    function handleDragOver(e) {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        return false;
    }

    function handleDrop(e) {
        e.preventDefault();
        const targetIndex = parseInt(this.dataset.index);

        if (draggedItemIndex !== targetIndex) {
            // Reorder the array
            const movedItem = phrases.splice(draggedItemIndex, 1)[0];
            phrases.splice(targetIndex, 0, movedItem);

            // Adjust editIndex if something moved
            if (isEditing) {
                if (editIndex === draggedItemIndex) {
                    editIndex = targetIndex;
                } else if (draggedItemIndex < editIndex && targetIndex >= editIndex) {
                    editIndex--;
                } else if (draggedItemIndex > editIndex && targetIndex <= editIndex) {
                    editIndex++;
                }
            }

            saveToLocalStorage();
            renderPhrases();
        }
    }

    function handleDragEnd() {
        this.classList.remove('dragging');
        draggedItemIndex = null;
    }

    // --- CRUD Functions ---

    function addPhrase() {
        const text = phraseInput.value.trim();
        if (!text) return;

        if (isEditing) {
            phrases[editIndex] = text;
            stopEditing();
        } else {
            phrases.unshift(text);
        }

        phraseInput.value = '';
        saveToLocalStorage();
        renderPhrases();
    }

    function deletePhrase(index) {
        if (confirm('確定要刪除這條常用語嗎？')) {
            phrases.splice(index, 1);
            saveToLocalStorage();
            renderPhrases();

            if (isEditing && editIndex === index) {
                stopEditing();
            } else if (isEditing && editIndex > index) {
                editIndex--;
            }
        }
    }

    function startEditing(index) {
        isEditing = true;
        editIndex = index;
        phraseInput.value = phrases[index];
        phraseInput.focus();
        addBtn.textContent = '更新';
        editModeIndicator.classList.remove('hidden');
    }

    function stopEditing() {
        isEditing = false;
        editIndex = null;
        phraseInput.value = '';
        addBtn.textContent = '新增';
        editModeIndicator.classList.add('hidden');
    }

    function copyToClipboard(index, btn) {
        const text = phrases[index];
        navigator.clipboard.writeText(text).then(() => {
            const originalText = btn.textContent;
            btn.textContent = '已複製！';
            btn.classList.add('success', 'success-anim');

            setTimeout(() => {
                btn.textContent = originalText;
                btn.classList.remove('success', 'success-anim');
            }, 1500);
        }).catch(err => {
            console.error('無法複製文字: ', err);
            alert('複製失敗，請手動複製。');
        });
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // --- Event Listeners ---

    addBtn.addEventListener('click', addPhrase);

    phraseInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
            addPhrase();
        }
    });

    cancelEditBtn.addEventListener('click', stopEditing);

    // Initial render
    renderPhrases();
});
