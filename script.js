// --- Theme Toggle (Status Bar Sync) ---
function toggleTheme() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.getElementById('theme-toggle').innerText = isDark ? '☀️' : '🌙';
    // Sync Mobile Status Bar Color
    document.getElementById('meta-theme-color').content = isDark ? '#000000' : '#f5f5f7';
}
if(localStorage.getItem('theme') === 'dark') {
    toggleTheme();
}

function getTodayDate() {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
}
function getCurrentMonthPrefix() {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
}
document.getElementById('sell-date').value = getTodayDate();

let sellData = [
    { date: getTodayDate(), items:[{ id: 101, name: "চাল (৫ কেজি)", price: 350 }, { id: 102, name: "ডাল ও তেল", price: 280 }] },
    { date: "2026-03-15", items:[{ id: 103, name: "গত মাসের বিক্রি ডেমো", price: 15500 }] } 
];
let nextCustId = 1004;
let customers =[
    { id: 1001, name: "রহিম ভাই", phone: "01711223344", avatarEmoji: "👨", image: null, dues:[{id: 1, date: getTodayDate(), item: "চাল ও ডাল", amount: 5000}], history:[] },
    { id: 1002, name: "করিম চাচা", phone: "01822334455", avatarEmoji: "👴", image: null, dues:[], history:[{clearDate: "2026-03-25", total: 1200}] },
    { id: 1003, name: "সাকিব", phone: "01933445566", avatarEmoji: "👦", image: null, dues:[{id: 2, date: getTodayDate(), item: "", amount: 120}], history:[] }
];

function resizeAndConvertImage(file, callback) {
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            const canvas = document.createElement('canvas');
            let width = img.width, height = img.height;
            if (width > height) { if (width > 200) { height *= 200 / width; width = 200; } } 
            else { if (height > 200) { width *= 200 / height; height = 200; } }
            canvas.width = width; canvas.height = height;
            canvas.getContext('2d').drawImage(img, 0, 0, width, height);
            callback(canvas.toDataURL('image/jpeg', 0.8)); 
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

let pendingNewCustImage = null; 
function handleNewCustImage(event) {
    const file = event.target.files[0];
    if(!file) return;
    resizeAndConvertImage(file, (base64Img) => {
        pendingNewCustImage = base64Img;
        document.getElementById('new-cust-preview').src = base64Img;
        document.getElementById('new-cust-preview').style.display = 'block';
        document.getElementById('new-cust-placeholder').style.display = 'none';
    });
}

let editingAvatarCustId = null; 
function triggerAvatarUpdate(id) {
    editingAvatarCustId = id;
    document.getElementById('update-avatar-input').click();
}
function handleAvatarUpdate(event) {
    const file = event.target.files[0];
    if(!file) return;
    resizeAndConvertImage(file, (base64Img) => {
        let cust = customers.find(c => c.id === editingAvatarCustId);
        if(cust) cust.image = base64Img;
        renderCustomers(); 
        event.target.value = ''; 
    });
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    event.target.classList.add('active');
    document.getElementById(tabId + '-tab').classList.add('active');
}

function calculateMonthlyTotals() {
    const currentMonth = getCurrentMonthPrefix();
    let monthTotals = {}; 
    sellData.forEach(day => {
        let monthStr = day.date.substring(0, 7);
        let dayTotal = day.items.reduce((sum, item) => sum + item.price, 0);
        monthTotals[monthStr] = (monthTotals[monthStr] || 0) + dayTotal;
    });

    document.getElementById('monthly-sell-total').innerText = "৳" + (monthTotals[currentMonth] || 0).toLocaleString('en-IN');

    let historyContainer = document.getElementById('monthly-history-container');
    let historyList = document.getElementById('monthly-history-list');
    historyList.innerHTML = '';
    let hasHistory = false;
    
    Object.keys(monthTotals).sort((a, b) => b.localeCompare(a)).forEach(m => {
        if(m !== currentMonth) {
            hasHistory = true;
            let niceMonth = new Date(m + '-01').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
            historyList.innerHTML += `<div class="history-item" style="padding:10px 0; border-bottom:1px solid var(--apple-border); display:flex; justify-content:space-between;"><span>${niceMonth}</span> <b>৳${monthTotals[m].toLocaleString('en-IN')}</b></div>`;
        }
    });

    historyContainer.style.display = hasHistory ? 'block' : 'none';

    let totalDue = customers.reduce((sum, cust) => sum + cust.dues.reduce((s, d) => s + d.amount, 0), 0);
    document.getElementById('total-market-due').innerText = "৳" + totalDue.toLocaleString('en-IN');
}

function renderSells() {
    const container = document.getElementById('days-container');
    container.innerHTML = '';
    const currentMonth = getCurrentMonthPrefix();
    let currentMonthSells = sellData.filter(day => day.date.startsWith(currentMonth)).sort((a, b) => new Date(b.date) - new Date(a.date));

    currentMonthSells.forEach(day => {
        if(day.items.length === 0) return;
        let total = day.items.reduce((sum, item) => sum + Number(item.price), 0);
        let niceDate = new Date(day.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

        container.innerHTML += `
        <div class="day-card">
            <div class="day-header"><span>${niceDate}</span> <span>৳${total.toLocaleString('en-IN')}</span></div>
            <div class="item-list">
                ${day.items.map(item => `
                    <div class="item-row">
                        <span>${item.name}</span>
                        <div style="display:flex; align-items:center;">
                            <b style="margin-right:15px;">৳${item.price}</b>
                            <button class="del-icon-btn" onclick="requestDelete('sell', '${day.date}', ${item.id})">✕</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>`;
    });
    calculateMonthlyTotals();
}

function addSellItem() {
    let dateVal = document.getElementById('sell-date').value;
    let nameVal = document.getElementById('sell-item').value;
    let priceVal = document.getElementById('sell-price').value;
    if(!dateVal || !nameVal || !priceVal) return alert("দয়া করে সম্পূর্ণ তথ্য দিন!");

    let existingDay = sellData.find(d => d.date === dateVal);
    if(existingDay) existingDay.items.push({ id: Date.now(), name: nameVal, price: Number(priceVal) });
    else sellData.push({ date: dateVal, items:[{ id: Date.now(), name: nameVal, price: Number(priceVal) }] });

    document.getElementById('sell-item').value = ''; document.getElementById('sell-price').value = '';
    renderSells();
}

let deleteRequest = { type: null, dayDate: null, itemId: null, custId: null };
function requestDelete(type, param1, param2) {
    deleteRequest = { type, dayDate: param1, itemId: param2, custId: param1 };
    document.getElementById('del-password').value = '';
    document.getElementById('password-modal').style.display = 'flex';
}
function confirmDelete() {
    if(document.getElementById('del-password').value !== "1234") return alert("পাসওয়ার্ড ভুল হয়েছে!");
    if(deleteRequest.type === 'sell') {
        let day = sellData.find(d => d.date === deleteRequest.dayDate);
        day.items = day.items.filter(i => i.id !== deleteRequest.itemId);
        renderSells();
    } else {
        customers = customers.filter(c => c.id !== deleteRequest.custId);
        renderCustomers(); 
    }
    closeModal('password-modal');
}

function openAddCustomerModal() {
    document.getElementById('new-cust-name').value = ''; document.getElementById('new-cust-phone').value = '';
    document.getElementById('new-cust-img').value = ''; pendingNewCustImage = null;
    document.getElementById('new-cust-preview').style.display = 'none'; document.getElementById('new-cust-placeholder').style.display = 'block';
    document.getElementById('add-cust-modal').style.display = 'flex';
}

function saveNewCustomer() {
    let name = document.getElementById('new-cust-name').value, phone = document.getElementById('new-cust-phone').value;
    if(!name) return alert('Customer এর নাম দিন!');
    customers.push({ id: nextCustId++, name, phone, avatarEmoji: "👤", image: pendingNewCustImage, dues:[], history:[] });
    closeModal('add-cust-modal'); renderCustomers(); 
}

function searchCustomers() { renderCustomers(document.getElementById('search-cust').value.toLowerCase()); }

function renderCustomers(searchQuery = "") {
    const container = document.getElementById('customer-container'); container.innerHTML = '';
    let filtered = customers.filter(c => c.name.toLowerCase().includes(searchQuery) || (c.phone && c.phone.includes(searchQuery)));
    
    document.getElementById('no-customer-msg').style.display = filtered.length ? 'none' : 'block';

    filtered.forEach(cust => {
        let totalDue = cust.dues.reduce((sum, d) => sum + Number(d.amount), 0);
        let dueClass = totalDue > 0 ? "" : "cleared";
        let dueText = totalDue > 0 ? `Due: ৳${totalDue.toLocaleString('en-IN')}` : (totalDue < 0 ? `Advance: ৳${Math.abs(totalDue).toLocaleString('en-IN')}` : "হিসাব ক্লিয়ার");
        let avatarHtml = cust.image ? `<img src="${cust.image}">` : cust.avatarEmoji;

        container.innerHTML += `
        <div class="cust-card" onclick="openCustomerModal(${cust.id})">
            <div class="cust-id-badge">#${cust.id}</div>
            <button class="menu-dots" onclick="event.stopPropagation(); requestDelete('customer', ${cust.id})">✕</button>
            <div class="avatar" onclick="event.stopPropagation(); triggerAvatarUpdate(${cust.id})">${avatarHtml}</div>
            <div class="cust-name">${cust.name}</div>
            ${cust.phone ? `<div class="cust-phone">${cust.phone}</div>` : ''}
            <div class="cust-due ${dueClass}">${dueText}</div>
        </div>`;
    });
    calculateMonthlyTotals();
}

let activeCustId = null;
function openCustomerModal(id) {
    activeCustId = id; let cust = customers.find(c => c.id === id);
    document.getElementById('modal-cust-name').innerText = cust.name;
    document.getElementById('due-date').value = getTodayDate(); document.getElementById('deposit-date').value = getTodayDate(); 
    refreshDueHistory(cust); document.getElementById('due-modal').style.display = 'flex';
}

function refreshDueHistory(cust) {
    let list = document.getElementById('due-history'), total = 0;
    list.innerHTML = cust.dues.map(d => {
        total += Number(d.amount);
        let dateStr = new Date(d.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
        let itemStr = d.item ? ` <span style="color:var(--apple-text-muted);font-size:12px">(${d.item})</span>` : "";
        return `<div class="item-row"><span>${dateStr}${itemStr}</span> <b style="color:${d.amount < 0 ? 'var(--apple-green)' : 'var(--apple-text)'}">${d.amount < 0 ? '-' : ''}৳${Math.abs(d.amount)}</b></div>`;
    }).join('') || "<p style='text-align:center;color:var(--apple-text-muted);padding:10px;'>কোনো লেনদেন নেই।</p>";
    
    document.getElementById('modal-total-due').innerText = total < 0 ? `-৳${Math.abs(total).toLocaleString('en-IN')} (অ্যাডভান্স)` : `৳${total.toLocaleString('en-IN')}`;
    document.getElementById('modal-total-due').className = `footer-amount ${total < 0 ? 'apple-green-text' : 'apple-red-text'}`;
    
    let clearBtn = document.getElementById('clear-due-btn');
    clearBtn.disabled = total <= 0; clearBtn.innerText = total <= 0 ? "হিসাব ক্লিয়ার আছে" : "সম্পূর্ণ হিসাব ক্লিয়ার করুন";
}

function addDue() {
    let d = document.getElementById('due-date').value, i = document.getElementById('due-item-name').value, a = document.getElementById('due-amount').value;
    if(!d || !a) return alert("তথ্য দিন!");
    let cust = customers.find(c => c.id === activeCustId);
    cust.dues.push({ id: Date.now(), date: d, item: i, amount: Math.abs(Number(a)) });
    document.getElementById('due-item-name').value = ''; document.getElementById('due-amount').value = '';
    refreshDueHistory(cust); renderCustomers(); 
}

function payDue() {
    let d = document.getElementById('deposit-date').value, a = document.getElementById('deposit-amount').value;
    if(!d || !a) return alert("তথ্য দিন!");
    let cust = customers.find(c => c.id === activeCustId);
    cust.dues.push({ id: Date.now(), date: d, item: "নগদ জমা", amount: -Math.abs(Number(a)) });
    document.getElementById('deposit-amount').value = ''; refreshDueHistory(cust); renderCustomers(); 
}

function clearCustomerAccount() {
    let cust = customers.find(c => c.id === activeCustId);
    let total = cust.dues.reduce((sum, d) => sum + Number(d.amount), 0);
    if(total > 0 && confirm(`নিশ্চিত যে অবশিষ্ট ৳${total} পরিশোধিত?`)) {
        if(!cust.history) cust.history = []; cust.history.push({ clearDate: getTodayDate(), total });
        cust.dues = []; refreshDueHistory(cust); renderCustomers(); 
    }
}

function closeModal(id) { document.getElementById(id).style.display = 'none'; }
window.onclick = function(e) { if(e.target.classList.contains('modal')) e.target.style.display = 'none'; }

renderSells(); renderCustomers();