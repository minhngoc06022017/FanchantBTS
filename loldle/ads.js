// ===== Cấu hình banner quảng cáo (Google AdSense) =====
// Sau khi được AdSense duyệt, điền 2 giá trị dưới đây rồi lưu file là xong.
// Để trống thì trang chỉ hiện khung giữ chỗ "Ad space".
const ADS_CONFIG = {
    client: '',   // Publisher ID, dạng 'ca-pub-1234567890123456'
    slot: '',     // Ad unit slot ID, dạng '1234567890' (tạo trong AdSense > Ads > By ad unit > Display ads)
};

const initAds = () => {
    const box = document.querySelector('#adSlot');
    if (!box) return;

    // Chưa cấu hình: hiện khung giữ chỗ để bạn thấy vị trí banner
    if (!ADS_CONFIG.client || !ADS_CONFIG.slot) {
        box.innerHTML = '<div class="ad-placeholder">Ad space · 728×90</div>';
        return;
    }

    // Đã cấu hình: nạp script AdSense và tạo khối quảng cáo responsive
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADS_CONFIG.client}`;
    document.head.appendChild(script);

    box.innerHTML = `<ins class="adsbygoogle" style="display:block"
        data-ad-client="${ADS_CONFIG.client}" data-ad-slot="${ADS_CONFIG.slot}"
        data-ad-format="horizontal" data-full-width-responsive="true"></ins>`;
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) { console.log('AdSense lỗi', e); }
};

initAds();
