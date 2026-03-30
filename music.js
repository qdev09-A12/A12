// ==========================================
// [File: music.js] - TRÌNH PHÁT NHẠC YOUTUBE NGẦM
// Đã tích hợp đồng bộ Âm lượng từ Cài Đặt
// ==========================================

// 🟢 CẬU THAY ĐỔI LINK NHẠC Ở ĐÂY NHÉ!
// Lấy đoạn mã ID của video YouTube (phần nằm sau chữ v= trong link)
// VD: https://www.youtube.com/watch?v=jfKfPfyJRdk -> ID là jfKfPfyJRdk
const musicList = [
    { id: 'chill-khong-loi', title: 'Nhạc Chill Không Lời', videoId: 'jfKfPfyJRdk' }, 
    { id: 'chill-co-loi', title: 'Nhạc Chill Có Lời', videoId: 'VmWQir-Pu0Q' }, 
    { id: 'dong-luc', title: 'Nhạc Động Lực', videoId: 'mM8bNIndTbw' },
    { id: 'nhac-trung', title: 'Nhạc Trung', videoId: 'UM3mmVv1ZZs' }
];

let ytPlayer;
let currentPlayingId = null;

// Hàm tải API YouTube ngầm
function loadYoutubeAPI() {
    if (document.getElementById('yt-api-script')) return;
    const tag = document.createElement('script');
    tag.src = "https://www.youtube.com/iframe_api";
    tag.id = 'yt-api-script';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
}

// Hàm này do YouTube API tự động gọi khi tải xong
function onYouTubeIframeAPIReady() {
    ytPlayer = new YT.Player('hidden-yt-player', {
        height: '0', // Ẩn hoàn toàn video
        width: '0',  // Ẩn hoàn toàn video
        playerVars: {
            'autoplay': 0,
            'controls': 0,
            'playsinline': 1
        },
        events: {
            'onStateChange': onPlayerStateChange
        }
    });
    // Đưa biến ytPlayer ra toàn cục để file settings.js có thể can thiệp chỉnh âm lượng real-time
    window.ytPlayer = ytPlayer; 
}

// Xử lý khi nhạc phát xong
function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.ENDED) {
        resetAllMusicButtons();
        currentPlayingId = null;
    }
}

// Mở giao diện Âm Nhạc
function openMusic() {
    if (typeof toggleSidebar === 'function') toggleSidebar(); 
    loadYoutubeAPI(); 

    let modal = document.getElementById('musicModal');
    if (!modal) {
        modal = document.createElement('div');
        modal.className = 'custom-modal overlay';
        modal.id = 'musicModal';
        document.body.appendChild(modal);
    }

    let html = `
        <div class="modal-content" style="max-width: 500px; padding: 25px;">
            <span class="close-btn" onclick="document.getElementById('musicModal').remove()">&times;</span>
            <h3 style="color: #ff9a9e; margin-top:0; text-align: center;"><i class="fa-solid fa-headphones"></i> Không Gian Âm Nhạc</h3>
            <p style="text-align: center; color: #777; font-size: 13px;">Vừa học vừa nghe nhạc cho có thêm động lực nha cậu!</p>
            <div class="music-grid">
    `;

    musicList.forEach(music => {
        // Tự động lấy ảnh bìa HD cực nét từ ID video YouTube
        const posterUrl = `https://img.youtube.com/vi/${music.videoId}/mqdefault.jpg`;
        
        let isPlaying = (currentPlayingId === music.id);
        let btnText = isPlaying ? "🛑 Dừng Nhạc" : "▶️ Phát Nhạc";
        let btnClass = isPlaying ? "btn-play-music playing" : "btn-play-music";

        html += `
            <div class="music-card">
                <div class="music-poster" style="background-image: url('${posterUrl}');"></div>
                <div class="music-title">${music.title}</div>
                <button id="btn-music-${music.id}" class="${btnClass}" onclick="toggleMusic('${music.id}', '${music.videoId}')">
                    ${btnText}
                </button>
            </div>
        `;
    });

    html += `</div></div>`;
    modal.innerHTML = html;
}

// Hàm xử lý khi bấm nút Play / Stop
function toggleMusic(id, videoId) {
    if (!ytPlayer || typeof ytPlayer.loadVideoById !== 'function') {
        if (typeof showCustomAlert === 'function') {
            showCustomAlert("⏳ Đợi tớ một xíu, trình phát nhạc đang khởi động...");
        } else {
            alert("⏳ Đợi tớ một xíu, trình phát nhạc đang khởi động...");
        }
        return;
    }

    const btn = document.getElementById(`btn-music-${id}`);

    if (currentPlayingId === id) {
        // Nếu đang bật bài này -> Bấm vào sẽ Dừng
        ytPlayer.pauseVideo();
        currentPlayingId = null;
        resetAllMusicButtons();
    } else {
        // Đang tắt hoặc đang bật bài khác -> Đổi sang bài này
        ytPlayer.loadVideoById(videoId);
        currentPlayingId = id;
        resetAllMusicButtons();
        
        // 🟢 ĐỒNG BỘ ÂM LƯỢNG TỪ BẢNG CÀI ĐẶT TRƯỚC KHI PHÁT 🟢
        let mVol = parseInt(localStorage.getItem('bgMusicVolume'));
        if (isNaN(mVol)) mVol = 50; // Mặc định 50% nếu chưa cài
        ytPlayer.setVolume(mVol);
        
        // Cập nhật trạng thái nút hiện tại thành Đang Phát (Đổi màu & Hiệu ứng)
        if (btn) {
            btn.className = "btn-play-music playing";
            btn.innerText = "🛑 Dừng Nhạc";
        }
    }
}

// Reset tất cả các nút về trạng thái Play bình thường
function resetAllMusicButtons() {
    musicList.forEach(music => {
        const b = document.getElementById(`btn-music-${music.id}`);
        if (b) {
            b.className = "btn-play-music";
            b.innerText = "▶️ Phát Nhạc";
        }
    });
}