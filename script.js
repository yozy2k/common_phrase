document.addEventListener('DOMContentLoaded', () => {
    const phraseInput = document.getElementById('phrase-input');
    const addBtn = document.getElementById('add-btn');
    const phraseList = document.getElementById('phrase-list');
    const emptyState = document.getElementById('empty-state');
    const editModeIndicator = document.getElementById('edit-mode-indicator');
    const cancelEditBtn = document.getElementById('cancel-edit');

    let phrases = JSON.parse(localStorage.getItem('phrases')) || [];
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

    phraseInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addPhrase();
        }
    });

    cancelEditBtn.addEventListener('click', stopEditing);

    // Initial render
    renderPhrases();
});
