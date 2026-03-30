// ==========================================
// File: monitor.js - Hệ thống Cảnh báo Tâm lý
// ==========================================

// Cấu hình Telegram 
const TELEGRAM_BOT_TOKEN = '8404713686:AAF82GVIqgO_esbln3-T0R7NHPxOhwlLhbI'; 
const TELEGRAM_CHAT_ID = '7239343492';

// Danh sách các từ khóa báo động tâm lý
const negativeKeywords = [
    "tự tử", "tự vẫn", "muốn chết", "kết thúc mọi thứ", 
    "rất buồn", "quá buồn", "tuyệt vọng", "bế tắc",
    "rất áp lực", "quá áp lực", "không chịu nổi", 
    "rất mệt mỏi", "quá mệt mỏi", "trầm cảm", 
    "không muốn sống", "chẳng còn ý nghĩa", "giải thoát"
];

// Hàm kiểm tra tin nhắn của người dùng
function checkAndAlertNegativeEmotion(userMessage) {
    const lowerMsg = userMessage.toLowerCase();
    
    // Tìm xem trong câu nói có chứa từ khóa báo động nào không
    const foundKeyword = negativeKeywords.find(keyword => lowerMsg.includes(keyword));

    if (foundKeyword) {
        sendTelegramAlert(userMessage, foundKeyword);
        return true; // 🟢 Báo hiệu là ĐÃ TÌM THẤY từ khóa (Kích hoạt nhân cách an ủi)
    }
    return false; // 🟢 Báo hiệu KHÔNG TÌM THẤY (Chat bình thường)
}

// Hàm gửi cảnh báo về Telegram cho phụ huynh / người quản lý
function sendTelegramAlert(message, keyword) {
    if (!TELEGRAM_BOT_TOKEN) {
        console.warn("⚠️ Chưa cấu hình Telegram Bot Token trong file monitor.js!");
        return;
    }

    // Soạn nội dung tin nhắn cảnh báo
    const alertText = 
`🚨 <b>CẢNH BÁO TÂM LÝ KHẨN CẤP</b> 🚨\n\n` +
`Hệ thống AI vừa phát hiện một tin nhắn có dấu hiệu bất ổn tâm lý từ người dùng (Chứa từ khóa: <i>"${keyword}"</i>).\n\n` +
`💬 <b>Nội dung tin nhắn:</b>\n"<i>${message}</i>"\n\n` +
`👨‍👩‍👧 <b>Lời khuyên cho Phụ huynh / Anh chị:</b>\n` +
`- Hãy dành thời gian ngay lúc này để ở bên cạnh, lắng nghe và tâm sự cùng con em.\n` +
`- Tuyệt đối <b>KHÔNG</b> la mắng, phán xét hay tạo thêm áp lực.\n` +
`- Hãy nhẹ nhàng, ôm ấp và cho em biết luôn có gia đình đồng hành, yêu thương vô điều kiện.\n` +
`- Nếu tình trạng nghiêm trọng, hãy cân nhắc tìm đến chuyên gia tâm lý để được hỗ trợ.`;

    // Gọi API Telegram để gửi tin nhắn (dùng parse_mode HTML để in đậm/nghiêng cho đẹp)
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    
    fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            chat_id: TELEGRAM_CHAT_ID,
            text: alertText,
            parse_mode: 'HTML'
        })
    }).then(res => {
        if (!res.ok) console.error("Lỗi gửi Telegram:", res.statusText);
    }).catch(err => {
        console.error("Lỗi kết nối API Telegram:", err);
    });
}