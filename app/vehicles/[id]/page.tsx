"use client";

import { use, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import CustomerLeadForm from "./CustomerLeadForm";
import { ArrowRight, ArrowUpRight, CalendarDays, CarFront, Fuel, Gauge, MapPin, MessageCircle, Phone, Settings2 } from "lucide-react";

type Vehicle = {
  id: string;
  name: string;
  year: number | null;
  mileage: number | null;
  price: number;
  fuel: string | null;
  transmission: string | null;
  condition: string | null;
  category: string | null;
  description: string | null;
  location: string;
  images: { id: string; url: string }[];
  dealer: { name: string | null; phone: string | null; address: string | null; description: string | null } | null;
};

const money = (value: number) => new Intl.NumberFormat("fr-DZ").format(value) + " دج";
const labels: Record<string, string> = {
  essence: "بنزين", diesel: "ديزل", gpl: "غاز GPL", hybrid: "هجين", electric: "كهربائية",
  manual: "يدوي", automatic: "أوتوماتيك", new: "جديدة", used: "مستعملة",
  SUV: "SUV", Berline: "سيدان", Citadine: "مدنية", Utilitaire: "نفعية", Pickup: "بيك أب", other: "أخرى",
};

export default function VehicleDetails({ params }: { params: Promise<{ id: string }> }) {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { id } = use(params);

  useEffect(() => {
    let active = true;
    fetch(`/api/vehicles/${encodeURIComponent(id)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "تعذر تحميل السيارة.");
        return data as Vehicle;
      })
      .then((data) => { if (active) setVehicle(data); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "حدث خطأ."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const phone = vehicle?.dealer?.phone ?? "";
  const whatsapp = useMemo(() => phone.replace(/\D/g, ""), [phone]);
  const images = vehicle?.images.length ? vehicle.images : [{ id: "placeholder", url: "/car-placeholder.svg" }];

  if (loading) return <main className="detail-state" dir="rtl">جارٍ تحميل تفاصيل السيارة...</main>;
  if (error || !vehicle) return <main className="detail-state" dir="rtl"><p>{error || "السيارة غير متاحة."}</p><Link href="/">العودة إلى الصفحة الرئيسية</Link></main>;

  return (
    <main className="vehicle-detail-page" dir="rtl">
      <header className="detail-header">
        <div className="detail-container detail-nav">
          <Link href="/" className="detail-brand"><span><CarFront size={22}/></span>AutoPro <b>DZ</b></Link>
          <Link href="/" className="back-link"><ArrowRight size={17}/> العودة إلى السيارات</Link>
        </div>
      </header>
      <div className="detail-container detail-content">
        <div className="detail-breadcrumb"><Link href="/">الرئيسية</Link><span>/</span><span>{vehicle.name}</span></div>
        <div className="detail-layout">
          <section className="detail-main">
            <div className="detail-gallery">
              <div className="detail-main-image"><img src={images[activeImage]?.url || images[0].url} alt={vehicle.name}/></div>
              {images.length > 1 && <div className="detail-thumbnails">{images.map((image, index) =>
                <button key={image.id} className={activeImage === index ? "active" : ""} onClick={() => setActiveImage(index)} aria-label={`الصورة ${index + 1}`}>
                  <img src={image.url} alt=""/>
                </button>
              )}</div>}
            </div>
            <div className="detail-title-row">
              <div><span className="detail-eyebrow">إعلان سيارة</span><h1>{vehicle.name}</h1><p><MapPin size={16}/>{vehicle.location || "الجزائر"}</p></div>
              <strong className="detail-price">{money(vehicle.price)}</strong>
            </div>
            <section className="spec-section">
              <h2>مواصفات السيارة</h2>
              <div className="spec-grid">
                <div><CalendarDays/><small>سنة الصنع</small><b>{vehicle.year ?? "غير محدد"}</b></div>
                <div><Gauge/><small>المسافة المقطوعة</small><b>{vehicle.mileage == null ? "غير محدد" : new Intl.NumberFormat("fr-DZ").format(vehicle.mileage) + " كم"}</b></div>
                <div><Fuel/><small>الوقود</small><b>{labels[vehicle.fuel || ""] || vehicle.fuel || "غير محدد"}</b></div>
                <div><Settings2/><small>ناقل الحركة</small><b>{labels[vehicle.transmission || ""] || vehicle.transmission || "غير محدد"}</b></div>
                <div><CarFront/><small>الحالة</small><b>{labels[vehicle.condition || ""] || "غير محدد"}</b></div>
                <div><CarFront/><small>الفئة</small><b>{labels[vehicle.category || ""] || vehicle.category || "غير محدد"}</b></div>
              </div>
            </section>
            <section className="description-section"><h2>وصف السيارة</h2><p>{vehicle.description?.trim() || "لم يضف البائع وصفاً لهذه السيارة."}</p></section>
          </section>
          <aside className="seller-card">
            <span className="detail-eyebrow">معلومات البائع</span>
            <h2>{vehicle.dealer?.name || "معرض سيارات"}</h2>
            {vehicle.dealer?.address && <p className="seller-address"><MapPin size={16}/>{vehicle.dealer.address}</p>}
            {vehicle.dealer?.description && <p className="seller-description">{vehicle.dealer.description}</p>}
            {phone ? <div className="seller-actions">
              <a className="seller-call" href={`tel:${phone}`}><Phone size={18}/> اتصال بالمعرض</a>
              <a className="seller-whatsapp" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer"><MessageCircle size={18}/> واتساب <ArrowUpRight size={16}/></a>
            </div> : <p className="seller-no-phone">رقم الاتصال غير متوفر حالياً.</p>}
            <p className="seller-note">تواصل مباشرة مع المعرض للاستفسار عن توفر السيارة وتفاصيلها.</p>
          </aside>
        </div>
        <CustomerLeadForm vehicleId={vehicle.id} />
      </div>
    </main>
  );
}
