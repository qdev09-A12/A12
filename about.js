// ==========================================
// File: about.js - Thông tin Giới thiệu Neon
// ==========================================

let currentAboutLang = 'vi';

// Dữ liệu dịch thuật 2 ngôn ngữ
const aboutData = {
    vi: [
        "Bot Chat Học Tập - Tâm Sự",
        "Được Phát Triển Bởi",
        "Tập Thể Lớp 11A12",
        "Trường Trung Học Phổ Thông Lý Nhân Việt Nam",
        "Repo Web Bot Chat Độc Quyền",
        "Không Copy Từ Bất Cứ Nguồn Nào!"
    ],
    en: [
        "Study & Confession Chatbot",
        "Proudly Developed By",
        "Class 11A12",
        "Vietnam High School",
        "Exclusive Web Chatbot Script",
        "NO COPYING FROM ANY SECOND PARTY!"
    ]
};

function openAbout() {
    if (typeof toggleSidebar === 'function') toggleSidebar();

    let modal = document.getElementById('aboutModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'custom-modal overlay';
        modal.id = 'aboutModal';
        document.body.appendChild(modal);
    }

    // Reset lại tiếng Việt mỗi khi mở
    currentAboutLang = 'vi';

    let html = `
        <div class="modal-content about-neon-bg" style="max-width: 580px; padding: 45px 25px; border-radius: 20px; position: relative;">
            <span class="close-btn neon-close" onclick="closeModal('aboutModal')">&times;</span>
            
            <button id="lang-toggle-btn" class="neon-lang-btn" onclick="switchAboutLang()">ENG</button>

            <h3 id="about-title-text" class="about-line" style="color: #fff; text-shadow: 0 0 15px #fff; margin-top:0; margin-bottom: 30px; text-align: center; font-size: 22px; font-weight: 800;">
                <i class="fa-solid fa-code"></i> Về Chúng Tớ
            </h3>
            
            <div>
                <div class="about-line neon-main" id="about-line-0">${aboutData.vi[0]}</div>
                <div class="about-line neon-sub" id="about-line-1">${aboutData.vi[1]}</div>
                <div class="about-line neon-class" id="about-line-2">${aboutData.vi[2]}</div>
                <div class="about-line neon-school" id="about-line-3">${aboutData.vi[3]}</div>
                
                <div style="border-top: 2px dashed rgba(255,255,255,0.2); margin-top: 30px; padding-top: 25px;">
                    <div class="about-line neon-exclusive" id="about-line-4">${aboutData.vi[4]}</div>
                    <div class="about-line neon-warning" id="about-line-5">${aboutData.vi[5]}</div>
                </div>
            </div>
        </div>
    `;
    modal.innerHTML = html;
}

function switchAboutLang() {
    // Đổi cờ ngôn ngữ
    currentAboutLang = currentAboutLang === 'vi' ? 'en' : 'vi';
    
    // Đổi chữ trên nút nhấp nháy
    const btn = document.getElementById('lang-toggle-btn');
    btn.innerHTML = currentAboutLang === 'vi' ? 'ENG' : 'VIE';

    // Đổi Tiêu đề (Biến mất rồi hiện lại)
    const title = document.getElementById('about-title-text');
    title.style.opacity = 0;
    title.style.transform = 'translateY(-15px)';
    setTimeout(() => {
        title.innerHTML = currentAboutLang === 'vi' ? '<i class="fa-solid fa-code"></i> Về Chúng Tớ' : '<i class="fa-solid fa-code"></i> About Us';
        title.style.opacity = 1;
        title.style.transform = 'translateY(0)';
    }, 300);

    // Hiệu ứng Cascade (Dịch chuyển chữ tuần tự từ dòng 1 xuống dòng 6)
    for (let i = 0; i < 6; i++) {
        const line = document.getElementById(`about-line-${i}`);
        
        // Tạo khoảng trễ 120ms cho mỗi dòng để tạo cảm giác quét từ trên xuống
        setTimeout(() => {
            // Hiệu ứng mờ đi và bay nhẹ lên
            line.style.opacity = 0;
            line.style.transform = 'translateY(-20px)';
            
            // Chờ chữ mờ hẳn rồi mới đổi nội dung và cho rớt xuống lại
            setTimeout(() => {
                line.innerText = aboutData[currentAboutLang][i];
                line.style.opacity = 1;
                line.style.transform = 'translateY(0)';
            }, 400); 
            
        }, i * 120); 
    }
}