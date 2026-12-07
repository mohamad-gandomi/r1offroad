import os

images_dir = r"D:\Development\fatima\frontend\public\images"
os.makedirs(images_dir, exist_ok=True)

# 1. Clean Wholesale Banner
banner_wholesale = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300" fill="none">
  <defs>
    <linearGradient id="navyBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
    <radialGradient id="orangeGlow" cx="80%" cy="30%" r="60%">
      <stop offset="0%" stop-color="#EA580C" stop-opacity="0.25"/>
      <stop offset="100%" stop-color="#EA580C" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bottleShine" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.8"/>
      <stop offset="30%" stop-color="#E2E8F0" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="#94A3B8" stop-opacity="0.6"/>
    </linearGradient>
  </defs>

  <rect width="720" height="300" rx="20" fill="url(#navyBg)"/>
  <rect width="720" height="300" rx="20" fill="url(#orangeGlow)"/>

  <!-- Left Illustration: Minimalist 3D PET Bottles -->
  <g transform="translate(60, 45)">
    <!-- Glow circle behind bottles -->
    <circle cx="100" cy="110" r="85" fill="#EA580C" fill-opacity="0.15"/>
    
    <!-- Big Bottle -->
    <g transform="translate(70, 10)">
      <rect x="22" y="0" width="16" height="10" rx="2" fill="#EA580C"/>
      <rect x="25" y="10" width="10" height="8" fill="#CBD5E1"/>
      <path d="M10 24 C10 18, 20 18, 25 18 L35 18 C40 18, 50 18, 50 24 L52 165 C52 174, 45 178, 30 178 C15 178, 8 174, 8 165 Z" fill="url(#bottleShine)"/>
      <line x1="16" y1="35" x2="16" y2="160" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.7"/>
    </g>

    <!-- Small Spray Bottle -->
    <g transform="translate(20, 40)">
      <rect x="18" y="0" width="14" height="8" rx="2" fill="#0F172A" stroke="#EA580C" stroke-width="1.5"/>
      <path d="M12 0 L25 -4 L25 2 Z" fill="#EA580C"/>
      <rect x="21" y="8" width="8" height="6" fill="#CBD5E1"/>
      <path d="M8 20 C8 15, 16 15, 21 15 L29 15 C34 15, 42 15, 42 20 L44 135 C44 142, 38 146, 25 146 C12 146, 6 142, 6 135 Z" fill="url(#bottleShine)" opacity="0.9"/>
      <line x1="12" y1="30" x2="12" y2="130" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" opacity="0.6"/>
    </g>
  </g>

  <!-- Right Typography (Clean & Bold) -->
  <g transform="translate(670, 75)">
    <!-- Badge -->
    <rect x="-190" y="0" width="190" height="34" rx="17" fill="#EA580C"/>
    <text x="-95" y="22" font-family="IRANSansXFaNum, sans-serif" font-weight="800" font-size="13" fill="#FFFFFF" text-anchor="middle">💥 تخفیف رسمی عمده</text>

    <!-- Title -->
    <text x="0" y="75" font-family="Morabba, IRANSansXFaNum, sans-serif" font-weight="900" font-size="30" fill="#FFFFFF" text-anchor="end">سفارش‌های بالای ۵۰۰ عدد</text>
    
    <!-- Subtitle -->
    <text x="0" y="115" font-family="IRANSansXFaNum, sans-serif" font-weight="500" font-size="15" fill="#94A3B8" text-anchor="end">خرید مستقیم از خط تولید با حداقل ۲۰٪ سود خرید</text>

    <!-- CTA Pill -->
    <g transform="translate(-180, 140)">
      <rect width="180" height="42" rx="21" fill="#FFFFFF" fill-opacity="0.12" stroke="#FFFFFF" stroke-opacity="0.3"/>
      <text x="90" y="26" font-family="IRANSansXFaNum, sans-serif" font-weight="700" font-size="13" fill="#FED7AA" text-anchor="middle">مشاهده قیمت پلکانی ←</text>
    </g>
  </g>
</svg>"""

with open(os.path.join(images_dir, "banner-wholesale-clean.svg"), "w", encoding="utf-8") as f:
    f.write(banner_wholesale)

# 2. Clean Custom Bottle Banner
banner_custom = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300" fill="none">
  <defs>
    <linearGradient id="customBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
    <radialGradient id="cyanGlow" cx="20%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#0284C7" stop-opacity="0.2"/>
      <stop offset="100%" stop-color="#0284C7" stop-opacity="0"/>
    </radialGradient>
  </defs>

  <rect width="720" height="300" rx="20" fill="url(#customBg)"/>
  <rect width="720" height="300" rx="20" fill="url(#cyanGlow)"/>

  <!-- Left Illustration: Minimalist Blueprint Bottle -->
  <g transform="translate(80, 50)">
    <rect x="0" y="0" width="180" height="200" rx="16" fill="#FFFFFF" fill-opacity="0.04" stroke="#0284C7" stroke-dasharray="4 4" stroke-width="1.5"/>
    <circle cx="90" cy="100" r="60" fill="#EA580C" fill-opacity="0.1"/>
    
    <!-- Blueprint Bottle Outline -->
    <rect x="75" y="30" width="30" height="15" rx="3" fill="#EA580C"/>
    <rect x="80" y="45" width="20" height="12" fill="#38BDF8" fill-opacity="0.5"/>
    <path d="M50 70 C50 60, 70 57, 80 57 L100 57 C110 57, 130 60, 130 70 L130 165 C130 175, 115 180, 90 180 C65 180, 50 175, 50 165 Z" fill="none" stroke="#FFFFFF" stroke-width="2.5"/>
    <line x1="40" y1="110" x2="140" y2="110" stroke="#0284C7" stroke-width="1" stroke-dasharray="2 2"/>
    <text x="90" y="114" font-family="monospace" font-size="9" fill="#38BDF8" text-anchor="middle">CUSTOM MOLD</text>
  </g>

  <!-- Right Typography -->
  <g transform="translate(670, 75)">
    <rect x="-190" y="0" width="190" height="34" rx="17" fill="#0284C7"/>
    <text x="-95" y="22" font-family="IRANSansXFaNum, sans-serif" font-weight="800" font-size="13" fill="#FFFFFF" text-anchor="middle">⭐ قالب‌سازی اختصاصی</text>

    <text x="0" y="75" font-family="Morabba, IRANSansXFaNum, sans-serif" font-weight="900" font-size="30" fill="#FFFFFF" text-anchor="end">تولید بطری با طرح شما</text>
    
    <text x="0" y="115" font-family="IRANSansXFaNum, sans-serif" font-weight="500" font-size="15" fill="#94A3B8" text-anchor="end">ارسال عکس نمونه و برآورد سریع هزینه ساخت قالب</text>

    <g transform="translate(-180, 140)">
      <rect width="180" height="42" rx="21" fill="#EA580C"/>
      <text x="90" y="26" font-family="IRANSansXFaNum, sans-serif" font-weight="700" font-size="13" fill="#FFFFFF" text-anchor="middle">ارسال عکس نمونه بطری ←</text>
    </g>
  </g>
</svg>"""

with open(os.path.join(images_dir, "banner-custom-clean.svg"), "w", encoding="utf-8") as f:
    f.write(banner_custom)

# 3. Clean Delivery Banner
banner_speed = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 300" fill="none">
  <defs>
    <linearGradient id="speedBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0F172A"/>
      <stop offset="100%" stop-color="#1E293B"/>
    </linearGradient>
  </defs>

  <rect width="720" height="300" rx="20" fill="url(#speedBg)"/>

  <!-- Left Illustration: Delivery Truck & Boxes -->
  <g transform="translate(70, 60)">
    <circle cx="100" cy="90" r="75" fill="#EA580C" fill-opacity="0.12"/>
    <rect x="20" y="60" width="100" height="70" rx="10" fill="#1E293B" stroke="#EA580C" stroke-width="2"/>
    <rect x="120" y="80" width="45" height="50" rx="6" fill="#EA580C"/>
    <circle cx="50" cy="135" r="14" fill="#FFFFFF"/>
    <circle cx="50" cy="135" r="6" fill="#0F172A"/>
    <circle cx="135" cy="135" r="14" fill="#FFFFFF"/>
    <circle cx="135" cy="135" r="6" fill="#0F172A"/>
    <rect x="40" y="30" width="40" height="30" rx="4" fill="#FED7AA" stroke="#EA580C"/>
  </g>

  <!-- Right Typography -->
  <g transform="translate(670, 75)">
    <rect x="-190" y="0" width="190" height="34" rx="17" fill="#EA580C"/>
    <text x="-95" y="22" font-family="IRANSansXFaNum, sans-serif" font-weight="800" font-size="13" fill="#FFFFFF" text-anchor="middle">🚚 تحویل سریع ۲۴ ساعته</text>

    <text x="0" y="75" font-family="Morabba, IRANSansXFaNum, sans-serif" font-weight="900" font-size="30" fill="#FFFFFF" text-anchor="end">ارسال فوری سراسر کشور</text>
    
    <text x="0" y="115" font-family="IRANSansXFaNum, sans-serif" font-weight="500" font-size="15" fill="#94A3B8" text-anchor="end">ارسال روزانه با باربری، تیپاکس و چاپار با بسته‌بندی ایمن</text>

    <g transform="translate(-180, 140)">
      <rect width="180" height="42" rx="21" fill="#FFFFFF" fill-opacity="0.12" stroke="#FFFFFF" stroke-opacity="0.3"/>
      <text x="90" y="26" font-family="IRANSansXFaNum, sans-serif" font-weight="700" font-size="13" fill="#FED7AA" text-anchor="middle">مشاهده همه بطری‌ها ←</text>
    </g>
  </g>
</svg>"""

with open(os.path.join(images_dir, "banner-speed-clean.svg"), "w", encoding="utf-8") as f:
    f.write(banner_speed)

print("Clean banners generated!")
