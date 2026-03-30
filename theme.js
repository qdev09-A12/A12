// ==========================================
// File: theme.js - Xử lý Sáng/Tối & Đom Đóm
// ==========================================

let fireflyElements = [];
let fireflyTimeouts = [];

function toggleTheme() {
    const body = document.body;
    const icon = document.querySelector('#theme-toggle i');
    
    body.classList.toggle('dark-theme');
    
    if (body.classList.contains('dark-theme')) {
        // Chuyển sang Mặt Trăng
        icon.className = 'fa-solid fa-cloud-moon';
        localStorage.setItem('theme', 'dark');
        startFireflies();
    } else {
        // Trở về Mặt Trời
        icon.className = 'fa-solid fa-sun';
        localStorage.setItem('theme', 'light');
        stopFireflies();
    }
}

// Giữ nguyên giao diện Đêm nếu load lại trang
document.addEventListener("DOMContentLoaded", () => {
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-theme');
        document.querySelector('#theme-toggle i').className = 'fa-solid fa-cloud-moon';
        startFireflies();
    } else {
        document.querySelector('#theme-toggle i').className = 'fa-solid fa-sun';
    }
});

// Kích hoạt Đom đóm bay lượn
function startFireflies() {
    const container = document.getElementById('fireflies-container');
    container.innerHTML = '';
    fireflyElements = [];
    
    // Tạo 6 chú đom đóm
    for (let i = 0; i < 6; i++) {
        let ff = document.createElement('div');
        ff.className = 'firefly';
        container.appendChild(ff);
        fireflyElements.push(ff);
        
        // Đặt ngẫu nhiên đom đóm rải rác trên màn hình ban đầu
        ff.style.transform = `translate(${Math.random() * window.innerWidth}px, ${Math.random() * window.innerHeight}px)`;
        
        // Delay một chút cho từng con cất cánh tự nhiên
        setTimeout(() => animateFirefly(ff), Math.random() * 2000);
    }
}

// Xóa đom đóm khi về ban ngày
function stopFireflies() {
    document.getElementById('fireflies-container').innerHTML = '';
    fireflyTimeouts.forEach(clearTimeout);
    fireflyTimeouts = [];
    fireflyElements = [];
}

// Logic AI: Bay quanh 1 vòng rồi đáp xuống viền khung chat
function animateFirefly(ff) {
    if (!document.body.classList.contains('dark-theme')) return;

    const chatbox = document.getElementById('chatbox');
    const rect = chatbox.getBoundingClientRect();
    
    // 1. Chọn ngẫu nhiên 1 cạnh của khung chat (0: Trên, 1: Phải, 2: Dưới, 3: Trái)
    const edge = Math.floor(Math.random() * 4);
    let targetX, targetY;
    
    if (edge === 0) { // Đậu cạnh trên
        targetX = rect.left + Math.random() * rect.width;
        targetY = rect.top;
    } else if (edge === 1) { // Đậu cạnh phải
        targetX = rect.right;
        targetY = rect.top + Math.random() * rect.height;
    } else if (edge === 2) { // Đậu cạnh dưới
        targetX = rect.left + Math.random() * rect.width;
        targetY = rect.bottom;
    } else { // Đậu cạnh trái
        targetX = rect.left;
        targetY = rect.top + Math.random() * rect.height;
    }

    // 2. Tạo tọa độ bay lượn ngẫu nhiên (Lượn 1 vòng quanh mục tiêu trước khi đậu)
    let hoverX = targetX + (Math.random() * 150 - 75); // Bay lệch ra khỏi mục tiêu 75px
    let hoverY = targetY + (Math.random() * 150 - 75);
    
    // Ra lệnh bay lượn lờ
    ff.style.transform = `translate(${hoverX}px, ${hoverY}px)`;
    
    // 3. Sau 2.5s lượn, bắt đầu đáp xuống viền khung chat
    let t1 = setTimeout(() => {
        ff.style.transform = `translate(${targetX - 3}px, ${targetY - 3}px)`; // Trừ đi 3px bù lại tâm của con đom đóm
    }, 2500);
    
    // 4. Nằm im trên viền từ 3s - 7s rồi cất cánh bay tiếp
    let restingTime = 3000 + Math.random() * 4000;
    let t2 = setTimeout(() => animateFirefly(ff), 2500 + restingTime);

    fireflyTimeouts.push(t1, t2);
}
