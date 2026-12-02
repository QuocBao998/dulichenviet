import React from "react";
import { motion as Motion } from "motion/react";
import { Clock, Plane, Navigation, ArrowRight, Star, CheckCircle } from "lucide-react";
import { TourItem } from "../../data/toursData";
import { useLang, t } from "../App";

// Danh sách ảnh phong cảnh du lịch thực tế độ phân giải cao, sáng rực rỡ thay thế hoàn toàn placeholder 600x400
export const SCENIC_TRAVEL_FALLBACKS = [
  "https://images.unsplash.com/photo-1508248467877-aec1b08de376?w=1000&q=85", // Đài Bắc rực rỡ
  "https://images.unsplash.com/photo-1490806843957-31f4c9a91c65?w=1000&q=85", // Núi Phú Sỹ & Hoa anh đào trời xanh
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e6/Ogi_Shirakawa-g%C5%8D%2C_Gifu%2C_Japan.jpg/960px-Ogi_Shirakawa-g%C5%8D%2C_Gifu%2C_Japan.jpg", // Làng cổ Shirakawa-go nắng vàng
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2a/%E0%B9%80%E0%B8%88%E0%B8%94%E0%B8%B5%E0%B8%A2%E0%B9%8C%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%98%E0%B8%B2%E0%B8%99%E0%B8%97%E0%B8%A3%E0%B8%87%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%84%E0%B9%8C%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%AD%E0%B8%A3%E0%B8%B8%E0%B8%932.jpg/960px-%E0%B9%80%E0%B8%88%E0%B8%94%E0%B8%B5%E0%B8%A2%E0%B9%8C%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%98%E0%B8%B2%E0%B8%99%E0%B8%97%E0%B8%A3%E0%B8%87%E0%B8%9B%E0%B8%A3%E0%B8%B2%E0%B8%87%E0%B8%84%E0%B9%8C%E0%B8%A7%E0%B8%B1%E0%B8%94%E0%B8%AD%E0%B8%A3%E0%B8%B8%E0%B8%932.jpg", // Chùa Wat Arun Bangkok rực nắng
  "https://images.unsplash.com/photo-1589394815804-964ed0be2eb5?w=1000&q=85", // Biển xanh ngọc Phuket
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Plaza_de_Espa%C3%B1a_%28Sevilla%29_-_01.jpg/960px-Plaza_de_Espa%C3%B1a_%28Sevilla%29_-_01.jpg", // Quảng trường Seville Tây Ban Nha
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/Gamcheon_Houses%2C_2024.jpg/960px-Gamcheon_Houses%2C_2024.jpg", // Làng sắc màu Gamcheon Busan
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Grand_Canyon_Horseshoe_Bend.jpg/960px-Grand_Canyon_Horseshoe_Bend.jpg", // Horseshoe Bend Bờ Tây Hoa Kỳ
];

export const DOMESTIC_TRAVEL_FALLBACKS = [
  "https://images.unsplash.com/photo-1528127269322-539801943592?w=1000&q=85", // Vịnh Hạ Long nắng xanh
  "https://images.unsplash.com/photo-1557750255-c76072a7aad1?w=1000&q=85", // Tràng An Ninh Bình
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/The_Golden_Bridge%2C_Ba_Na_Hills%2C_Vietnam.jpg/960px-The_Golden_Bridge%2C_Ba_Na_Hills%2C_Vietnam.jpg", // Cầu Vàng Bà Nà Đà Nẵng
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/M%E1%BB%99t_c%E1%BA%A3nh_%E1%BB%9F_ch%E1%BB%A3_n%E1%BB%95i_C%C3%A1i_R%C4%83ng.jpg/960px-M%E1%BB%99t_c%E1%BA%A3nh_%E1%BB%9F_ch%E1%BB%A3_n%E1%BB%95i_C%C3%A1i_R%C4%83ng.jpg", // Chợ nổi Cái Răng Miền Tây
  "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/Tr%C3%A0_S%C6%B0_1.jpg/960px-Tr%C3%A0_S%C6%B0_1.jpg", // Rừng tràm Trà Sư An Giang
];

export function getSafeTourImage(tour: TourItem, idx = 0): string {
  if (tour.image && !tour.image.includes("placehold") && !tour.image.includes("600x400") && !tour.image.includes("via.placeholder")) {
    return tour.image;
  }
  const pool = tour.category === "trong-nuoc" ? DOMESTIC_TRAVEL_FALLBACKS : SCENIC_TRAVEL_FALLBACKS;
  const hash = (tour.id || tour.code || tour.title || "").split("").reduce((acc, c) => acc + c.charCodeAt(0), idx);
  return pool[hash % pool.length];
}

interface LiquidTourCardProps {
  tour: TourItem;
  onSelect: (tour: TourItem) => void;
  onBook?: (tour: TourItem) => void;
  index?: number;
  badgeType?: "hot" | "new" | "price" | "local" | "trend" | "unique";
  featuredHighlight?: boolean;
}

export const LiquidTourCard = React.forwardRef<HTMLDivElement, LiquidTourCardProps>(
  function LiquidTourCard({ tour, onSelect, onBook, index = 0, badgeType, featuredHighlight = false }, ref) {
  const { lang } = useLang();
  const isContact = tour.price === null || tour.priceFormatted === "Liên hệ";
  const tourImg = getSafeTourImage(tour, index);

  const originalPriceFormatted = React.useMemo(() => {
    if (!featuredHighlight || typeof tour.price !== "number" || tour.price <= 0) return null;
    const bump = Math.max(1000000, Math.round((tour.price * 0.12) / 100000) * 100000);
    return `${(tour.price + bump).toLocaleString("vi-VN")} VNĐ`;
  }, [featuredHighlight, tour.price]);

  // Flag or country emoji
  const getCountryDisplay = (country: string, category?: TourItem["category"]) => {
    if (
      category === "trong-nuoc" ||
      country.includes("Việt Nam") ||
      country.includes("Miền Tây") ||
      country.includes("Miền Bắc") ||
      country.includes("Miền Trung") ||
      country.includes("Đà Lạt") ||
      country.includes("Huế") ||
      country.includes("Đà Nẵng") ||
      country.includes("Tây Ninh") ||
      country.includes("Nha Trang") ||
      country.includes("Bảo Lộc") ||
      country.includes("Tà Đùng") ||
      country.includes("Tà Xùa") ||
      country.includes("Cần Thơ") ||
      country.includes("Mỹ Tho") ||
      country.includes("Cà Mau")
    ) return "🇻🇳 " + country;
    if (country.includes("Hàn Quốc")) return "🇰🇷 " + country;
    if (country.includes("Đài Loan")) return "🇹🇼 " + country;
    if (country.includes("Nhật Bản")) return "🇯🇵 " + country;
    if (country.includes("Dubai") || country.includes("UAE")) return "🇦🇪 " + country;
    if (country.includes("Bhutan")) return "🇧🇹 " + country;
    if (country.includes("Trung Quốc")) return "🇨🇳 " + country;
    if (country.includes("Hong Kong") || country.includes("HongKong")) return "🇭🇰 " + country;
    if (country.includes("Thái Lan")) return "🇹🇭 " + country;
    if (country.includes("Campuchia")) return "🇰🇭 " + country;
    if (country.includes("Philippines") || country.includes("Cebu")) return "🇵🇭 " + country;
    if (country.includes("Indonesia") || country.includes("Bali")) return "🇮🇩 " + country;
    if (country.includes("Lào")) return "🇱🇦 " + country;
    if (country.includes("Malaysia") || country.includes("Singapore")) return "🇸🇬 🇲🇾 " + country;
    if (country.includes("Singapore")) return "🇸🇬 " + country;
    if (country.includes("Thổ Nhĩ Kỳ")) return "🇹🇷 " + country;
    if (country.includes("Châu Âu")) return "🇪🇺 " + country;
    if (country.includes("Tây Âu") || country.includes("Pháp")) return "🇫🇷 🇨🇭 " + country;
    if (country.includes("Đông Âu") || country.includes("Áo") || country.includes("Đức")) return "🇦🇹 🇩🇪 " + country;
    if (country.includes("Nam Âu") || country.includes("Tây Ban Nha") || country.includes("Bồ Đào Nha")) return "🇪🇸 🇵🇹 " + country;
    if (country.includes("Hoa Kỳ") || country.includes("Mỹ") || country.includes("USA")) return "🇺🇸 " + country;
    return "✈️ " + country;
  };

  // Badge styling matching the user's screenshot
  const renderBadge = () => {
    const rawBadge = (tour.badge || "HOT").toUpperCase();

    if ((tour.category === "trong-nuoc" || tour.cats?.includes("hanh-huong")) && tour.badge) {
      return (
        <span className="px-3.5 py-1.5 rounded-full font-black text-[11px] text-[#003B5C] bg-white/95 backdrop-blur-md shadow-md uppercase tracking-wide">
          {tour.badge}
        </span>
      );
    }

    // Determine style based on badge content or badgeType prop
    if (badgeType === "hot" || rawBadge.includes("HOT") || rawBadge.includes("SIÊU PHẨM")) {
      return (
        <span className="px-3.5 py-1.5 rounded-full font-black text-xs text-white bg-[#E53935] shadow-md flex items-center gap-1 uppercase tracking-wide">
          <span>HOT</span>
          <span className="text-sm leading-none">🔥</span>
        </span>
      );
    }
    if (badgeType === "new" || rawBadge.includes("MỚI") || rawBadge.includes("HÀNH TRÌNH VÀNG") || rawBadge.includes("ĐẶC SẮC")) {
      return (
        <span className="px-3.5 py-1.5 rounded-full font-black text-xs text-white bg-[#00A651] shadow-md uppercase tracking-wide">
          MỚI
        </span>
      );
    }
    if (badgeType === "price" || rawBadge.includes("GIÁ TỐT") || rawBadge.includes("MÙA THU")) {
      return (
        <span className="px-3.5 py-1.5 rounded-full font-black text-xs text-[#002238] bg-[#FFB800] shadow-md uppercase tracking-wide">
          GIÁ TỐT
        </span>
      );
    }
    if (badgeType === "trend" || rawBadge.includes("TREND") || rawBadge.includes("BÁN CHẠY")) {
      return (
        <span className="px-3.5 py-1.5 rounded-full font-black text-xs text-white bg-[#FF3B30] shadow-md flex items-center gap-1 uppercase tracking-wide">
          <span>TREND</span>
          <span className="text-sm leading-none">🔥</span>
        </span>
      );
    }
    if (badgeType === "unique" || rawBadge.includes("ĐỘC BẢN") || rawBadge.includes("CÔNG NGHỆ")) {
      return (
        <span className="px-3.5 py-1.5 rounded-full font-black text-xs text-white bg-[#1e64ae] shadow-md uppercase tracking-wide">
          ĐỘC BẢN
        </span>
      );
    }
    if (badgeType === "local" || tour.category === "trong-nuoc") {
      return (
        <span className="px-3.5 py-1.5 rounded-full font-black text-xs text-[#003B5C] bg-white shadow-md uppercase tracking-wide">
          {tour.badge || "NỘI ĐỊA"}
        </span>
      );
    }

    return (
      <span className="px-3.5 py-1.5 rounded-full font-black text-xs text-white bg-[#00A651] shadow-md uppercase tracking-wide">
        {tour.badge || "HOT"}
      </span>
    );
  };

  const isAirTransport = tour.category !== "trong-nuoc" || tour.airline.toLowerCase().includes("bay");

  return (
    <Motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.07, 0.35), ease: "easeOut" }}
      whileHover={{
        y: featuredHighlight ? -10 : -8,
        transition: featuredHighlight
          ? { type: "spring", stiffness: 320, damping: 22 }
          : { duration: 0.25 }
      }}
      onClick={() => onSelect(tour)}
      className={`group relative flex flex-col rounded-[2.2rem] overflow-hidden bg-white border transition-all duration-300 cursor-pointer ${
        featuredHighlight
          ? "border-gray-100/90 shadow-[0_14px_42px_-12px_rgba(0,59,92,0.09)] hover:border-red-200/80 hover:shadow-[0_26px_58px_-12px_rgba(30,100,174,0.2),0_12px_28px_-8px_rgba(220,38,38,0.16)]"
          : "border-gray-100 shadow-[0_12px_40px_-10px_rgba(0,0,0,0.07)] hover:shadow-[0_20px_50px_-10px_rgba(30,100,174,0.18)]"
      }`}
    >
      {/* ── Media slot with Top & Bottom Overlays ── */}
      <div className="relative h-60 md:h-64 w-full overflow-hidden shrink-0 rounded-t-[2.2rem]">
        <img
          src={tourImg}
          alt={tour.title}
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget as HTMLImageElement;
            target.onerror = null;
            const pool = tour.category === "trong-nuoc" ? DOMESTIC_TRAVEL_FALLBACKS : SCENIC_TRAVEL_FALLBACKS;
            target.src = pool[index % pool.length];
          }}
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          loading="lazy"
        />

        {/* Diagonal Liquid Glass Sheen on Hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-[180%] transition-transform duration-1000 ease-out bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-20deg]"
        />
        
        {/* Soft bottom vignette for country tag contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

        {/* Top Badges: Left Badge + Right Star Circle */}
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-none gap-2">
          {renderBadge()}

          {/* Star Circle Button */}
          <div className="w-10 h-10 rounded-full bg-white/30 backdrop-blur-md border border-white/50 flex items-center justify-center text-amber-400 shadow-sm transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12 shrink-0">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
          </div>
        </div>

        {/* Bottom Country Pill */}
        <div className="absolute bottom-4 left-4 z-10">
          <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/20 text-white text-xs font-bold shadow-sm">
            <span>{getCountryDisplay(tour.country, tour.category)}</span>
          </div>
        </div>
      </div>

      {/* ── Card Content Body ── */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          {/* Tour Code */}
          {tour.code && (
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#EEF4FB] text-[#1e64ae] font-mono text-[11px] font-black tracking-wide">
                {tour.code}
              </span>
            </div>
          )}

          {/* Title - Crisp bold navy 2 lines with headroom for Vietnamese stacked diacritics */}
          <h3
            className="text-[17px] md:text-lg font-extrabold text-[#003B5C] leading-[1.42] tracking-[-0.01em] pt-0.5 uppercase line-clamp-2 mb-4 group-hover:text-[#1e64ae] transition-colors"
            title={tour.title}
          >
            {tour.title}
          </h3>

          {/* Metadata pill container: Green Clock + Duration • Blue Transport */}
          <div className="flex items-center gap-2.5 text-xs font-semibold text-gray-500 mb-5 bg-[#F8FAFC] py-2.5 px-4 rounded-full border border-gray-100">
            <div className="flex items-center gap-1.5 font-bold text-gray-600 shrink-0">
              <Clock className="w-4 h-4 text-[#00A651] shrink-0" />
              <span>{tour.duration}</span>
            </div>
            <span className="text-gray-300 font-bold">•</span>
            <div className="flex items-center gap-1.5 font-bold text-gray-600 truncate">
              {isAirTransport ? (
                <Plane className="w-4 h-4 text-[#1e64ae] shrink-0" />
              ) : (
                <Navigation className="w-4 h-4 text-[#1e64ae] shrink-0" />
              )}
              <span className="truncate">
                {tour.airline === "Hàng không" ? t(lang, "Bay khứ hồi", "Round trip") : tour.airline}
              </span>
            </div>
          </div>

          {/* Key Highlights list matching snippet */}
          {tour.highlights && tour.highlights.length > 0 && (
            <ul className="text-xs text-gray-600 mb-5 space-y-1.5 min-h-[3.5rem]">
              {tour.highlights.slice(0, 3).map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-[#00A651] shrink-0 mt-0.5" />
                  <span className="line-clamp-1 font-medium text-gray-700">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Price & Arrow Action Button */}
        {featuredHighlight && !isContact ? (
          <div className="relative pt-3 mt-1 border-t border-gray-100/90">
            <div className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5">
              <div
                className="group/redbox featured-price-capsule relative"
                style={{ animationDelay: `${(index % 4) * 0.55}s` }}
              >
                <div className="featured-ticket-mask relative overflow-hidden bg-gradient-to-r from-[#8E0C17] via-[#D92027] to-[#F34822] py-3 pl-4 pr-3.5 sm:py-3.5 sm:pl-4.5 sm:pr-4">
                  {/* Subtle inner ticket border frame */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-[4px] inset-x-[11px] border border-white/20"
                  />
                  {/* Top specular glass highlight edge */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/65 to-transparent"
                  />
                  {/* Soft ambient inner corner glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-6 -right-4 w-24 h-24 rounded-full bg-amber-300/25 blur-xl"
                  />
                  {/* Diagonal traveling sheen across the red gradient */}
                  <div
                    aria-hidden="true"
                    className="featured-price-shimmer pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                    style={{ animationDelay: `${(index % 4) * 0.6}s` }}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    {/* Price Content */}
                    <div className="min-w-0 flex-1 flex flex-col">
                      <div className="flex items-center mb-1">
                        <span className="h-1.5 rounded-full bg-[#FFE066] shadow-[0_0_8px_rgba(255,224,102,0.95)] shrink-0 w-0 opacity-0 scale-0 mr-0 group-hover/redbox:w-1.5 group-hover/redbox:opacity-100 group-hover/redbox:scale-100 group-hover/redbox:mr-1.5 transition-all duration-300" />
                        <span className="text-[10px] font-extrabold text-rose-50/95 uppercase tracking-[0.12em] leading-none">
                          {t(lang, "GIÁ TỪ", "FROM")}
                        </span>
                        {originalPriceFormatted && (
                          <span className="ml-1.5 text-[10px] font-bold text-white/75 line-through decoration-white/85 decoration-[1.5px] tabular-nums leading-none truncate">
                            {originalPriceFormatted}
                          </span>
                        )}
                      </div>

                      {/* Oversized Yellow-Orange Gradient Price Digits + VNĐ */}
                      <div className="inline-flex items-baseline gap-1 whitespace-nowrap">
                        <span className="text-[21px] sm:text-[23px] lg:text-[17px] xl:text-[22px] 2xl:text-[25px] font-black tracking-[-0.03em] tabular-nums leading-none bg-gradient-to-b from-[#FFF9C4] via-[#FFD039] to-[#FF7A00] bg-clip-text text-transparent drop-shadow-[0_2px_3px_rgba(88,8,6,0.72)]">
                          {tour.priceFormatted.replace(/\s*VNĐ$/i, "").trim()}
                        </span>
                        <span className="text-[10px] lg:text-[9px] xl:text-[11px] font-black tracking-wide leading-none bg-gradient-to-b from-[#FFF9C4] via-[#FFD039] to-[#FF8800] bg-clip-text text-transparent drop-shadow-[0_1.5px_2px_rgba(88,8,6,0.72)]">
                          VNĐ
                        </span>
                      </div>
                    </div>

                    {/* Cleanly Nested White-Gold Arrow CTA */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelect(tour);
                      }}
                      aria-label="Xem chi tiết"
                      className="w-8 h-8 xl:w-9 xl:h-9 rounded-xl bg-white/95 text-[#C91822] group-hover:bg-[#FFE066] group-hover:text-[#7D0A14] flex items-center justify-center transition-all duration-300 shadow-[0_6px_14px_rgba(90,8,10,0.28)] group-hover:scale-105 shrink-0 cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4 xl:w-5 xl:h-5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {tour.priceNote && (
              <div className="text-[11px] text-gray-500 font-medium mt-2 line-clamp-1" title={tour.priceNote}>
                {tour.priceNote}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-end justify-between gap-2 pt-3 border-t border-gray-100/80">
            <div className="min-w-0 flex-1">
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-0.5">
                {t(lang, "GIÁ TỪ", "FROM")}
              </div>
              {isContact ? (
                <div className="text-xl font-black text-[#1e64ae]">
                  {t(lang, "Liên hệ", "Contact")}
                </div>
              ) : (
                <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#1e64ae] to-[#00A651] tabular-nums">
                  {tour.priceFormatted}
                </div>
              )}
              {tour.priceNote && (
                <div className="text-[11px] text-gray-500 font-medium mt-0.5 line-clamp-1" title={tour.priceNote}>
                  {tour.priceNote}
                </div>
              )}
            </div>

            {/* Rounded square arrow button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onSelect(tour);
              }}
              aria-label="Xem chi tiết"
              className="w-11 h-11 rounded-2xl bg-[#EEF4FB] text-[#1e64ae] group-hover:bg-[#1e64ae] group-hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm shrink-0"
            >
              <ArrowRight className="w-5 h-5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        )}
      </div>
    </Motion.div>
  );
});

LiquidTourCard.displayName = "LiquidTourCard";
