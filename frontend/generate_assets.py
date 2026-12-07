import os

images_dir = r"D:\Development\fatima\frontend\public\images"
os.makedirs(images_dir, exist_ok=True)

# 1. Logo SVG
logo_svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 60" fill="none">
  <defs>
    <linearGradient id="gradOrange" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FB923C"/>
      <stop offset="100%" stop-color="#EA580C"/>
    </linearGradient>
    <linearGradient id="gradNavy" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#1E293B"/>
      <stop offset="100%" stop-color="#0F172A"/>
    </linearGradient>
  </defs>
  <!-- Bottle Icon Motif -->
  <g transform="translate(10, 6)">
    <!-- Cap -->
    <rect x="18" y="2" width="12" height="6" rx="2" fill="url(#gradOrange)"/>
    <!-- Neck -->
    <rect x="20" y="8" width="8" height="4" fill="#94A3B8"/>
    <!-- Bottle Body -->
    <path d="M12 14 C12 12, 16 12, 20 12 L28 12 C32 12, 36 12, 36 14 L38 38 C38 43, 34 46, 29 46 L19 46 C14 46, 10 43, 10 38 Z" fill="url(#gradNavy)"/>
    <!-- Liquid / Glass Glow -->
    <path d="M14 26 C18 24, 30 28, 34 26 L35 38 C35 41, 32 43, 28 43 L20 43 C16 43, 13 41, 13 38 Z" fill="url(#gradOrange)" opacity="0.85"/>
    <circle cx="24" cy="34" r="3" fill="#FFFFFF" opacity="0.6"/>
  </g>
  <!-- Brand Text -->
  <text x="65" y="32" font-family="IRANSansXFaNum, Tahoma, sans-serif" font-weight="900" font-size="22" fill="#0F172A">فـاطیما پَـت</text>
  <text x="65" y="48" font-family="IRANSansXFaNum, Tahoma, sans-serif" font-weight="500" font-size="11" fill="#EA580C">تولید و تأمین تخصصی انواع بطری پلاستیکی</text>
</svg>"""

with open(os.path.join(images_dir, "logo.svg"), "w", encoding="utf-8") as f:
    f.write(logo_svg)

# Helper function to generate bottle SVGs
def create_bottle_svg(name, title, volume, color_liquid, cap_type):
    cap_svg = ""
    if cap_type == "flip":
        cap_svg = """<rect x="85" y="24" width="30" height="12" rx="3" fill="#EA580C"/>
                     <path d="M92 24 L108 24 L105 16 L95 16 Z" fill="#F97316"/>"""
    elif cap_type == "spray":
        cap_svg = """<rect x="90" y="26" width="20" height="10" rx="2" fill="#1E293B"/>
                     <rect x="96" y="16" width="8" height="10" fill="#94A3B8"/>
                     <path d="M94 16 L112 12 L112 18 L94 20 Z" fill="#EA580C"/>
                     <circle cx="112" cy="15" r="1.5" fill="#38BDF8"/>"""
    elif cap_type == "pump":
        cap_svg = """<rect x="88" y="28" width="24" height="8" rx="2" fill="#1E293B"/>
                     <rect x="97" y="16" width="6" height="12" fill="#94A3B8"/>
                     <path d="M94 16 L120 14 C124 14, 124 19, 120 19 L94 20 Z" fill="#EA580C"/>"""
    else: # screw
        cap_svg = """<rect x="86" y="24" width="28" height="12" rx="2" fill="#1E293B"/>
                     <line x1="88" y1="28" x2="112" y2="28" stroke="#475569" stroke-width="1.5"/>
                     <line x1="88" y1="32" x2="112" y2="32" stroke="#475569" stroke-width="1.5"/>"""

    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" fill="none">
  <defs>
    <linearGradient id="petGlass" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#F1F5F9" stop-opacity="0.9"/>
      <stop offset="25%" stop-color="#FFFFFF" stop-opacity="0.95"/>
      <stop offset="70%" stop-color="#E2E8F0" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#CBD5E1" stop-opacity="0.85"/>
    </linearGradient>
    <linearGradient id="liquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="{color_liquid}" stop-opacity="0.85"/>
      <stop offset="100%" stop-color="{color_liquid}" stop-opacity="0.98"/>
    </linearGradient>
    <filter id="shadow" x="-10%" y="-5%" width="120%" height="115%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#0F172A" flood-opacity="0.12"/>
    </filter>
  </defs>

  <!-- Background Base Light Circle -->
  <circle cx="100" cy="130" r="85" fill="#F8FAFC" />
  <circle cx="100" cy="130" r="70" fill="#F1F5F9" stroke="#E2E8F0" stroke-width="1"/>

  <!-- Bottle Cap -->
  {cap_svg}

  <!-- Bottle Neck -->
  <rect x="91" y="36" width="18" height="10" fill="#E2E8F0" stroke="#CBD5E1"/>

  <!-- Bottle Body with Shadow -->
  <g filter="url(#shadow)">
    <path d="M65 65 C65 48, 80 46, 91 46 L109 46 C120 46, 135 48, 135 65 L138 185 C138 198, 126 205, 110 205 L90 205 C74 205, 62 198, 62 185 Z" fill="url(#petGlass)" stroke="#94A3B8" stroke-width="1.5"/>
    
    <!-- Liquid Content Preview -->
    <path d="M66 115 C75 112, 125 116, 134 115 L136 183 C136 195, 125 202, 110 202 L90 202 C75 202, 64 195, 64 183 Z" fill="url(#liquidGrad)"/>
    
    <!-- Glass Light Reflection -->
    <path d="M72 70 L72 185" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
    <path d="M78 80 L78 175" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.5"/>
  </g>

  <!-- Volume Badge -->
  <g transform="translate(130, 45)">
    <rect width="55" height="24" rx="12" fill="#0F172A"/>
    <text x="27" y="16" font-family="IRANSansXFaNum, sans-serif" font-weight="700" font-size="11" fill="#FFFFFF" text-anchor="middle">{volume}</text>
  </g>
</svg>"""
    with open(os.path.join(images_dir, f"{name}.svg"), "w", encoding="utf-8") as f:
        f.write(svg)

# Generate bottles
bottles = [
    ("bottle-30cc", "بطری پت ۳۰ سی‌سی", "۳۰ cc", "#38BDF8", "screw"),
    ("bottle-40cc", "بطری پت ۴۰ سی‌سی لوسیون", "۴۰ cc", "#F472B6", "flip"),
    ("bottle-50cc", "بطری پت ۵۰ سی‌سی بهداشتی", "۵۰ cc", "#34D399", "flip"),
    ("bottle-60cc", "بطری پت ۶۰ سی‌سی اسپری", "۶۰ cc", "#FB923C", "spray"),
    ("bottle-120cc", "بطری پت ۱۲۰ سی‌سی", "۱۲۰ cc", "#818CF8", "screw"),
    ("bottle-250cc", "بطری پت ۲۵۰ سی‌سی پمپی", "۲۵۰ cc", "#2DD4BF", "pump"),
    ("bottle-500cc", "بطری پت ۵۰۰ سی‌سی مایعات", "۵۰۰ cc", "#FBBF24", "screw"),
]

for b in bottles:
    create_bottle_svg(b[0], b[1], b[2], b[3], b[4])

# 3. Banners SVGs
def create_banner_svg(filename, title, subtitle, badge, accent_color, bg_gradient):
    svg = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 360" fill="none">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      {bg_gradient}
    </linearGradient>
    <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#FFFFFF" stroke-opacity="0.05" stroke-width="1"/>
    </pattern>
  </defs>

  <rect width="800" height="360" rx="24" fill="url(#bgGrad)"/>
  <rect width="800" height="360" rx="24" fill="url(#gridPattern)"/>

  <!-- Visual Accent Circles -->
  <circle cx="700" cy="80" r="140" fill="{accent_color}" fill-opacity="0.15"/>
  <circle cx="120" cy="280" r="90" fill="{accent_color}" fill-opacity="0.1"/>

  <!-- Badge -->
  <rect x="520" y="45" width="220" height="38" rx="19" fill="{accent_color}"/>
  <text x="630" y="70" font-family="IRANSansXFaNum, sans-serif" font-weight="700" font-size="16" fill="#FFFFFF" text-anchor="middle">{badge}</text>

  <!-- Title & Subtitle -->
  <text x="740" y="145" font-family="Morabba, IRANSansXFaNum, sans-serif" font-weight="900" font-size="34" fill="#FFFFFF" text-anchor="end">{title}</text>
  <text x="740" y="200" font-family="IRANSansXFaNum, sans-serif" font-weight="400" font-size="18" fill="#E2E8F0" text-anchor="end">{subtitle}</text>

  <!-- CTA Pill Button -->
  <g transform="translate(540, 245)">
    <rect width="200" height="52" rx="26" fill="#FFFFFF"/>
    <text x="100" y="33" font-family="IRANSansXFaNum, sans-serif" font-weight="700" font-size="16" fill="#0F172A" text-anchor="middle">مشاهده و استعلام قیمت</text>
  </g>

  <!-- Illustration on Left -->
  <g transform="translate(80, 50)">
    <rect x="40" y="40" width="160" height="220" rx="20" fill="#FFFFFF" fill-opacity="0.1" stroke="#FFFFFF" stroke-opacity="0.2"/>
    <circle cx="120" cy="150" r="50" fill="{accent_color}" fill-opacity="0.3"/>
    <!-- Bottle silhouette -->
    <rect x="105" y="70" width="30" height="15" rx="3" fill="#FFFFFF"/>
    <path d="M85 105 C85 95, 95 90, 105 90 L135 90 C145 90, 155 95, 155 105 L155 210 C155 220, 145 225, 135 225 L105 225 C95 225, 85 220, 85 210 Z" fill="#FFFFFF" fill-opacity="0.85"/>
  </g>
</svg>"""
    with open(os.path.join(images_dir, filename), "w", encoding="utf-8") as f:
        f.write(svg)

create_banner_svg(
    "banner-wholesale.svg",
    "تخفیف ویژه سفارش‌های بالای ۵۰۰ عدد",
    "خرید مستقیم و بی‌واسطه از خط تولید پت با تضمین پایین‌ترین قیمت",
    "💥 پله‌های قیمت عمده و سازمانی",
    "#EA580C",
    '<stop offset="0%" stop-color="#0F172A"/><stop offset="100%" stop-color="#1E293B"/>'
)

create_banner_svg(
    "banner-custom.svg",
    "ساخت بطری با قالب اختصاصی برند شما",
    "ارسال عکس نمونه بطری دلخواه و دریافت سریع پیش‌فاکتور تولید",
    "⭐ بطری سفارشی و طرح خاص",
    "#10B981",
    '<stop offset="0%" stop-color="#064E3B"/><stop offset="100%" stop-color="#0F172A"/>'
)

create_banner_svg(
    "banner-speed.svg",
    "ارسال فوری و بسته‌بندی ایمن سراسر کشور",
    "ارسال روزانه با باربری، تیپاکس و پیک به تمامی شهرها",
    "🚚 تحویل سریع ۲۴ تا ۴۸ ساعته",
    "#3B82F6",
    '<stop offset="0%" stop-color="#1E1B4B"/><stop offset="100%" stop-color="#0F172A"/>'
)

print("All visual assets generated successfully!")
