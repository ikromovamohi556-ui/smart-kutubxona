// Boshlang'ich demo kitoblar bazasi
const defaultBooks = [
    {
        id: 1,
        title: "O‘tkan kunlar",
        author: "Abdulla Qodiriy",
        category: "Badiiy",
        color: "linear-gradient(135deg, #6366f1, #8b5cf6)",
        desc: "O‘zbek romanchiligining ilk va eng buyuk namunasi. Otabek va Kumush muhabbati tarixi.",
        status: "available", // available | borrowed
        borrowedBy: null,
        borrowedDate: null
    },
    {
        id: 2,
        title: "Clean Code (Toza kod)",
        author: "Robert C. Martin",
        category: "Dasturlash",
        color: "linear-gradient(135deg, #0ea5e9, #2563eb)",
        desc: "Dasturchilar uchun mukammal, tushunarli va sifatli kod yozish bo‘yicha qo‘llanma.",
        status: "available",
        borrowedBy: null,
        borrowedDate: null
    },
    {
        id: 3,
        title: "Atom odatlar",
        author: "Jeyms Klir",
        category: "Ilmiy",
        color: "linear-gradient(135deg, #10b981, #059669)",
        desc: "Kichik o‘zgarishlar orqali ulkan natijalarga erishishning ilmiy asoslangan usullari.",
        status: "borrowed",
        borrowedBy: "Azizbek Toshpulatov (9-B)",
        borrowedDate: "14.12.2026"
    },
    {
        id: 4,
        title: "Kichkina Shahzoda",
        author: "Antuan de Sent-Ekzyuperi",
        category: "Jahon",
        color: "linear-gradient(135deg, #f59e0b, #d97706)",
        desc: "Do‘stlik, mehr-oqibat va hayot mazmuni haqida falsafiy ertak-qissa.",
        status: "available",
        borrowedBy: null,
        borrowedDate: null
    },
    {
        id: 5,
        title: "Python Asoslari",
        author: "Eric Matthes",
        category: "Dasturlash",
        color: "linear-gradient(135deg, #ec4899, #db2777)",
        desc: "Noldan boshlab Python dasturlash tilini va amaliy loyihalarni o‘rganish kitobi.",
        status: "available",
        borrowedBy: null,
        borrowedDate: null
    }
];

// Global holat (State)
let books = JSON.parse(localStorage.getItem('smart_lib_books')) || defaultBooks;
let activities = JSON.parse(localStorage.getItem('smart_lib_activities')) || [
    "Azizbek Toshpulatov (9-B) 'Atom odatlar' kitobini band qildi.",
    "Kutubxonachi bazaga 'Python Asoslari' kitobini qo‘shdi."
];
let currentUser = null;
let selectedLoginRole = 'student';
let currentCategoryFilter = 'Barchasi';

// Ma'lumotlarni saqlash funksiyasi
function saveData() {
    localStorage.setItem('smart_lib_books', JSON.stringify(books));
    localStorage.setItem('smart_lib_activities', JSON.stringify(activities));
}

// Bildirishnoma ko'rsatish
function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Login ekranida rol tanlash
function selectLoginRole(role) {
    selectedLoginRole = role;
    document.querySelectorAll('.role-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.role-btn[data-role="${role}"]`).classList.add('active');

    if (role === 'student') {
        document.getElementById('class-input-group').style.display = 'block';
        document.getElementById('admin-pass-group').style.display = 'none';
    } else {
        document.getElementById('class-input-group').style.display = 'none';
        document.getElementById('admin-pass-group').style.display = 'block';
    }
}

// Tizimga kirish
function handleLogin(e) {
    e.preventDefault();
    const name = document.getElementById('username-input').value.trim();
    if (!name) return;

    if (selectedLoginRole === 'librarian') {
        const pass = document.getElementById('admin-password').value;
        if (pass !== '1234') {
            showToast("❌ Parol noto‘g‘ri! Demo parol: 1234");
            return;
        }
        currentUser = { name: name, role: 'librarian', label: 'Kutubxonachi' };
    } else {
        const userClass = document.getElementById('userclass-input').value.trim() || 'O‘quvchi';
        currentUser = { name: `${name} (${userClass})`, shortName: name, role: 'student', label: userClass };
    }

    // UI ni moslash
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('app-screen').style.display = 'flex';
    document.getElementById('display-name').textContent = currentUser.shortName || currentUser.name;
    document.getElementById('display-role').textContent = currentUser.label;
    document.getElementById('user-avatar').textContent = name.charAt(0).toUpperCase();

    if (currentUser.role === 'student') {
        document.getElementById('student-menu').style.display = 'flex';
        document.getElementById('librarian-menu').style.display = 'none';
        switchTab('st-catalog', document.querySelector('#student-menu .nav-item'));
    } else {
        document.getElementById('student-menu').style.display = 'none';
        document.getElementById('librarian-menu').style.display = 'flex';
        switchTab('lib-dashboard', document.querySelector('#librarian-menu .nav-item'));
    }

    updateAllViews();
    showToast(`Xush kelibsiz, ${name}!`);
}

// Tizimdan chiqish
function logout() {
    currentUser = null;
    document.getElementById('app-screen').style.display = 'none';
    document.getElementById('login-screen').style.display = 'flex';
}

// Menyular bo'yicha alohida oynalarga o'tish
function switchTab(tabId, btnElement) {
    // Barcha bo'limlarni yashirish
    document.querySelectorAll('.tab-section').forEach(sec => sec.classList.remove('active'));
    // Tanlangan bo'limni ochish
    document.getElementById(tabId).classList.add('active');

    // Menyudagi active klassini yangilash
    const parentMenu = btnElement.parentElement;
    parentMenu.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    btnElement.classList.add('active');

    updateAllViews();
}

// Barcha ko'rinishlarni yangilash
function updateAllViews() {
    if (!currentUser) return;
    if (currentUser.role === 'student') {
        renderStudentCatalog();
        renderMyBooks();
    } else {
        renderAdminDashboard();
        renderAdminBooksTable();
        renderBorrowedRequests();
    }
}

// ================= O'QUVCHI FUNKSIYALARI =================

function filterByCategory(category, btn) {
    currentCategoryFilter = category;
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    renderStudentCatalog();
}

function renderStudentCatalog() {
    const grid = document.getElementById('catalog-grid');
    const searchQuery = document.getElementById('search-input').value.toLowerCase();

    const filtered = books.filter(book => {
        const matchesCat = currentCategoryFilter === 'Barchasi' || book.category === currentCategoryFilter;
        const matchesSearch = book.title.toLowerCase().includes(searchQuery) || book.author.toLowerCase().includes(searchQuery);
        return matchesCat && matchesSearch;
    });

    if (filtered.length === 0) {
        grid.innerHTML = `<p style="color: var(--text-muted);">Hech qanday kitob topilmadi...</p>`;
        return;
    }

    grid.innerHTML = filtered.map(book => `
        <div class="book-card">
            <div class="book-cover" style="background: ${book.color};">
                <span class="book-genre">${book.category}</span>
                <i class="fa-solid fa-book"></i>
            </div>
            <div class="book-body">
                <h3 class="book-title">${book.title}</h3>
                <div class="book-author"><i class="fa-solid fa-pen-nib"></i> ${book.author}</div>
                <p class="book-desc">${book.desc}</p>
                <div class="book-footer">
                    <span class="status-badge ${book.status === 'available' ? 'status-available' : 'status-borrowed'}">
                        ${book.status === 'available' ? '● Mavjud' : '● Band qilingan'}
                    </span>
                    ${book.status === 'available' 
                        ? `<button class="btn-action btn-borrow" onclick="borrowBook(${book.id})">Band qilish</button>`
                        : `<button class="btn-action btn-disabled" disabled>Band</button>`
                    }
                </div>
            </div>
        </div>
    `).join('');
}

function borrowBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book || book.status !== 'available') return;

    const today = new Date().toLocaleDateString('uz-UZ');
    book.status = 'borrowed';
    book.borrowedBy = currentUser.name;
    book.borrowedDate = today;

    activities.unshift(`${currentUser.name} "${book.title}" kitobini band qildi.`);
    saveData();
    updateAllViews();
    showToast(`✅ "${book.title}" muvaffaqiyatli band qilindi!`);
}

function renderMyBooks() {
    const container = document.getElementById('my-books-list');
    const myBooks = books.filter(b => b.status === 'borrowed' && b.borrowedBy === currentUser.name);
    document.getElementById('my-books-count').textContent = myBooks.length;

    if (myBooks.length === 0) {
        container.innerHTML = `<div class="form-card"><p>Sizda hozircha band qilingan kitoblar yo‘q. Katalogdan tanlang!</p></div>`;
        return;
    }

    container.innerHTML = myBooks.map(book => `
        <div class="book-card">
            <div class="book-cover" style="background: ${book.color};">
                <span class="book-genre">Olingan sana: ${book.borrowedDate}</span>
                <i class="fa-solid fa-bookmark"></i>
            </div>
            <div class="book-body">
                <h3 class="book-title">${book.title}</h3>
                <div class="book-author">${book.author}</div>
                <p class="book-desc">Qaytarish muddati: 14 kun ichida maktab kutubxonasiga topshiring.</p>
                <div class="book-footer">
                    <span class="status-badge status-borrowed">O‘qilmoqda</span>
                    <button class="btn-action btn-return" onclick="returnBook(${book.id})">Qaytarish</button>
                </div>
            </div>
        </div>
    `).join('');
}

function returnBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;

    activities.unshift(`${book.borrowedBy} "${book.title}" kitobini kutubxonaga qaytardi.`);
    book.status = 'available';
    book.borrowedBy = null;
    book.borrowedDate = null;

    saveData();
    updateAllViews();
    showToast(`📚 "${book.title}" kutubxonaga qaytarildi!`);
}

function recommendBook(mood) {
    const resultBox = document.getElementById('ai-recommendation-result');
    let recommended = books.find(b => b.status === 'available');

    if (mood === 'texnologiya') {
        recommended = books.find(b => b.category === 'Dasturlash') || recommended;
    } else if (mood === 'tarix') {
        recommended = books.find(b => b.category === 'Badiiy') || recommended;
    } else if (mood === 'sarguzasht') {
        recommended = books.find(b => b.category === 'Jahon') || recommended;
    } else {
        recommended = books.find(b => b.category === 'Ilmiy') || recommended;
    }

    resultBox.style.display = 'block';
    if (recommended) {
        resultBox.innerHTML = `
            <h4 style="color: #15803d; margin-bottom: 6px;">✨ Smart Tizim Tavsiyasi:</h4>
            <p><strong>"${recommended.title}"</strong> — ${recommended.author}</p>
            <p style="font-size: 13px; color: #374151; margin: 6px 0 12px;">${recommended.desc}</p>
            ${recommended.status === 'available' 
                ? `<button class="btn-action btn-borrow" onclick="borrowBook(${recommended.id})">Hoziroq band qilish</button>`
                : `<span class="status-badge status-borrowed">Hozirda band qilingan</span>`
            }
        `;
    }
}

// ================= KUTUBXONACHI FUNKSIYALARI =================

function renderAdminDashboard() {
    const total = books.length;
    const borrowed = books.filter(b => b.status === 'borrowed').length;
    const available = total - borrowed;

    document.getElementById('stat-total-books').textContent = total;
    document.getElementById('stat-available-books').textContent = available;
    document.getElementById('stat-borrowed-books').textContent = borrowed;
    document.getElementById('requests-count').textContent = borrowed;

    const logContainer = document.getElementById('activity-log');
    logContainer.innerHTML = activities.slice(0, 6).map(act => `
        <div class="activity-item">${act}</div>
    `).join('');
}

function renderAdminBooksTable() {
    const tbody = document.getElementById('admin-books-table');
    tbody.innerHTML = books.map(book => `
        <tr>
            <td><strong>${book.title}</strong></td>
            <td>${book.author}</td>
            <td>${book.category}</td>
            <td>
                <span class="status-badge ${book.status === 'available' ? 'status-available' : 'status-borrowed'}">
                    ${book.status === 'available' ? 'Mavjud' : `Band (${book.borrowedBy})`}
                </span>
            </td>
            <td>
                <button class="btn-delete" onclick="deleteBook(${book.id})">
                    <i class="fa-solid fa-trash"></i> O‘chirish
                </button>
            </td>
        </tr>
    `).join('');
}

function handleAddBook(e) {
    e.preventDefault();
    const title = document.getElementById('book-title').value.trim();
    const author = document.getElementById('book-author').value.trim();
    const category = document.getElementById('book-category').value;
    const color = document.getElementById('book-color').value;
    const desc = document.getElementById('book-desc').value.trim() || "Maktab kutubxonasi fondidagi adabiyot.";

    const newBook = {
        id: Date.now(),
        title,
        author,
        category,
        color,
        desc,
        status: 'available',
        borrowedBy: null,
        borrowedDate: null
    };

    books.unshift(newBook);
    activities.unshift(`Kutubxonachi "${title}" kitobini bazaga qo‘shdi.`);
    saveData();

    document.getElementById('add-book-form').reset();
    updateAllViews();
    showToast(`🎉 "${title}" bazaga qo‘shildi!`);
}

function deleteBook(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    books = books.filter(b => b.id !== bookId);
    activities.unshift(`Kutubxonachi "${book.title}" kitobini bazadan o‘chirdi.`);
    saveData();
    updateAllViews();
    showToast(`🗑 "${book.title}" o‘chirildi.`);
}

function renderBorrowedRequests() {
    const container = document.getElementById('borrowed-list-container');
    const borrowedBooks = books.filter(b => b.status === 'borrowed');
    document.getElementById('requests-count').textContent = borrowedBooks.length;

    if (borrowedBooks.length === 0) {
        container.innerHTML = `<div class="form-card"><p>Hozircha o‘quvchilar tomonidan band qilingan kitoblar yo‘q.</p></div>`;
        return;
    }

    container.innerHTML = borrowedBooks.map(book => `
        <div class="book-card">
            <div class="book-cover" style="background: ${book.color};">
                <span class="book-genre">O‘quvchi: ${book.borrowedBy}</span>
                <i class="fa-solid fa-user-check"></i>
            </div>
            <div class="book-body">
                <h3 class="book-title">${book.title}</h3>
                <div class="book-author">Sana: ${book.borrowedDate}</div>
                <div class="book-footer">
                    <span class="status-badge status-borrowed">O‘quvchida</span>
                    <button class="btn-action btn-return" onclick="returnBook(${book.id})">Qabul qilib olish</button>
                </div>
            </div>
        </div>
    `).join('');
}