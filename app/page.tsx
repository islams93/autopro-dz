"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, BadgeCheck, CarFront, ChevronDown, Gauge, Heart, Languages, MapPin, Menu, Search, Settings2, ShieldCheck, SlidersHorizontal, Sparkles, Phone, Fuel, CalendarDays, X } from "lucide-react";

type Car = { id:string; name:string; year:number; price:number; km:string; fuel:string; gearbox:string; location:string; image:string; tag?:string; category:string };
type Wilaya = { id:number; name_ar:string; name_fr:string | null };
type Commune = { id:number; wilaya_id:number; name_ar:string; name_fr:string | null };
const money=(n:number)=>new Intl.NumberFormat("fr-DZ").format(n)+" دج";

export default function Home(){
 const [lang,setLang]=useState<"ar"|"fr">("ar");
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("all");
 const [minPrice,setMinPrice]=useState("");
 const [maxPrice,setMaxPrice]=useState("");
 const [minYear,setMinYear]=useState("");
 const [maxYear,setMaxYear]=useState("");
 const [fuel,setFuel]=useState("all");
 const [transmission,setTransmission]=useState("all");
 const [wilayas,setWilayas]=useState<Wilaya[]>([]);
 const [communes,setCommunes]=useState<Commune[]>([]);
 const [wilayaId,setWilayaId]=useState("all");
 const [communeId,setCommuneId]=useState("all");
 const [searching,setSearching]=useState(false);
 const [menu,setMenu]=useState(false);
 const [saved,setSaved]=useState<string[]>([]);
 const [cars,setCars]=useState<Car[]>([]);
 const [loading,setLoading]=useState(true);
 const fr=lang==="fr";
 const runSearch=async()=>{setSearching(true);try{const params=new URLSearchParams();if(query.trim())params.set("q",query.trim());if(category!=="all")params.set("category",category);if(minPrice)params.set("min_price",minPrice);if(maxPrice)params.set("max_price",maxPrice);if(minYear)params.set("min_year",minYear);if(maxYear)params.set("max_year",maxYear);if(fuel!=="all")params.set("fuel",fuel);if(transmission!=="all")params.set("transmission",transmission);if(wilayaId!=="all")params.set("wilaya_id",wilayaId);if(communeId!=="all")params.set("commune_id",communeId);const response=await fetch(`/api/vehicles?${params.toString()}`,{cache:"no-store"});if(!response.ok)throw new Error("search failed");const data=await response.json();setCars(Array.isArray(data)?data:[]);document.getElementById("cars")?.scrollIntoView({behavior:"smooth"});}catch(error){console.error(error);}finally{setSearching(false);}};
 useEffect(()=>{
  let active=true;
  fetch("/api/locations").then(async response=>{if(!response.ok)throw new Error("locations request failed");return response.json();}).then(data=>{if(active){setWilayas(Array.isArray(data.wilayas)?data.wilayas:[]);setCommunes(Array.isArray(data.communes)?data.communes:[]);}}).catch(error=>console.error(error));
  fetch("/api/vehicles")
   .then(async response=>{if(!response.ok) throw new Error("vehicles request failed"); return response.json();})
   .then(data=>{if(active) setCars(Array.isArray(data)?data:[]);})
   .catch(error=>{console.error(error); if(active) setCars([]);})
   .finally(()=>{if(active) setLoading(false);});
  return ()=>{active=false;};
 },[]);
 const t=(ar:string,frText:string)=>fr?frText:ar;
 const filtered=cars;
 return <main className={fr?"site french":"site"} dir={fr?"ltr":"rtl"}>
  <header className="topbar"><div className="container nav">
   <a className="brand" href="#"><span className="brand-mark"><CarFront size={23}/></span><span>Auto<span>Pro</span><small>DZ</small></span></a>
   <nav className={menu?"nav-links open":"nav-links"}><a href="#cars">{t("السيارات","Véhicules")}</a><a href="#services">{t("خدماتنا","Services")}</a><a href="#about">{t("من نحن","À propos")}</a><a href="#contact">{t("اتصل بنا","Contact")}</a></nav>
   <div className="nav-actions"><button className="lang" onClick={()=>setLang(fr?"ar":"fr")}><Languages size={16}/>{fr?"العربية":"FR"}</button><a className="dealer-link" href="/login">{t("دخول التاجر","Connexion")} <ArrowUpRight size={16}/></a><button className="menu-btn" onClick={()=>setMenu(!menu)} aria-label="Menu">{menu?<X/>:<Menu/>}</button></div>
  </div></header>
  <section className="hero"><div className="hero-shade"/><div className="container hero-content">
   <div className="eyebrow"><span/> {t("وجهتك لشراء سيارتك القادمة","VOTRE PROCHAINE VOITURE COMMENCE ICI")}</div>
   <h1>{t("اعثر على السيارة","Trouvez votre")}<br/><em>{t("التي تستحقها.","prochaine voiture.")}</em></h1>
   <p>{t("اكتشف مجموعة مختارة من السيارات الجديدة والمستعملة لدى وكلاء ومحلات موثوقة في الجزائر.","Découvrez une sélection de véhicules neufs et d’occasion auprès de professionnels en Algérie.")}</p>
   <a className="primary-btn" href="#cars">{t("اكتشف السيارات","Découvrir les véhicules")} <ArrowLeft size={18}/></a>
   <div className="hero-stats"><div><b>{cars.length}</b><span>{t("إعلان متاح حالياً","annonces disponibles")}</span></div><div><b>DZD</b><span>{t("الدينار الجزائري","Dinar algérien")}</span></div><div><b>🇩🇿</b><span>{t("السوق الجزائرية","Marché algérien")}</span></div></div>
  </div><div className="hero-caption"><span>01 / 03</span><span>{t("اكتشف. اختر. انطلق.","DÉCOUVREZ. CHOISISSEZ. PARTEZ.")}</span></div></section>
  <section className="search-wrap container"><div className="search-heading"><div><span className="kicker">{t("بحث ذكي","RECHERCHE INTELLIGENTE")}</span><h2>{t("ما السيارة التي تبحث عنها؟","Quelle voiture recherchez-vous ?")}</h2></div><span className="search-icon"><SlidersHorizontal/></span></div>
   <div className="search-panel advanced-search">
    <label className="search-field"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("الماركة أو الموديل...","Marque ou modèle...")}/></label>
    <label className="select-field"><span>{t("الفئة","Catégorie")}</span><select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{t("جميع الفئات","Toutes catégories")}</option><option value="SUV">SUV</option><option value="Berline">{t("سيدان","Berline")}</option><option value="Citadine">{t("مدنية","Citadine")}</option><option value="Utilitaire">{t("مركبة نفعية","Utilitaire")}</option><option value="Pickup">Pickup</option><option value="other">{t("أخرى","Autre")}</option></select><ChevronDown size={16}/></label>
    <label className="select-field"><span>{t("الوقود","Carburant")}</span><select value={fuel} onChange={e=>setFuel(e.target.value)}><option value="all">{t("كل الأنواع","Tous")}</option><option value="essence">{t("بنزين","Essence")}</option><option value="diesel">{t("ديزل","Diesel")}</option><option value="gpl">GPL</option><option value="hybrid">{t("هجين","Hybride")}</option><option value="electric">{t("كهربائي","Électrique")}</option></select><ChevronDown size={16}/></label>
    <label className="select-field"><span>{t("ناقل الحركة","Transmission")}</span><select value={transmission} onChange={e=>setTransmission(e.target.value)}><option value="all">{t("الكل","Tous")}</option><option value="manual">{t("يدوي","Manuelle")}</option><option value="automatic">{t("أوتوماتيك","Automatique")}</option></select><ChevronDown size={16}/></label>
    <label className="select-field"><span>{t("الولاية","Wilaya")}</span><select value={wilayaId} onChange={e=>{setWilayaId(e.target.value);setCommuneId("all");}}><option value="all">{t("كل الولايات","Toutes les wilayas")}</option>{wilayas.map(w=><option key={w.id} value={w.id}>{fr?(w.name_fr||w.name_ar):w.name_ar}</option>)}</select><ChevronDown size={16}/></label>
    <label className="select-field"><span>{t("البلدية","Commune")}</span><select value={communeId} onChange={e=>setCommuneId(e.target.value)} disabled={wilayaId==="all"}><option value="all">{t("كل البلديات","Toutes les communes")}</option>{communes.filter(c=>wilayaId!=="all"&&String(c.wilaya_id)===wilayaId).map(c=><option key={c.id} value={c.id}>{fr?(c.name_fr||c.name_ar):c.name_ar}</option>)}</select><ChevronDown size={16}/></label>
    <input className="filter-input" type="number" min="0" value={minPrice} onChange={e=>setMinPrice(e.target.value)} placeholder={t("أقل سعر (دج)","Prix min (DA)")}/>
    <input className="filter-input" type="number" min="0" value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} placeholder={t("أقصى سعر (دج)","Prix max (DA)")}/>
    <input className="filter-input" type="number" min="1950" max="2035" value={minYear} onChange={e=>setMinYear(e.target.value)} placeholder={t("من سنة","Année min")}/>
    <input className="filter-input" type="number" min="1950" max="2035" value={maxYear} onChange={e=>setMaxYear(e.target.value)} placeholder={t("إلى سنة","Année max")}/>
    <button className="search-btn" onClick={runSearch} disabled={searching}><Search size={18}/>{searching?t("جار البحث...","Recherche..."):t("ابحث الآن","Rechercher")}</button>
    <button className="reset-search" onClick={()=>{setQuery("");setCategory("all");setMinPrice("");setMaxPrice("");setMinYear("");setMaxYear("");setFuel("all");setTransmission("all");setWilayaId("all");setCommuneId("all");fetch("/api/vehicles").then(r=>r.json()).then(d=>setCars(Array.isArray(d)?d:[]));}}>{t("إعادة ضبط","Réinitialiser")}</button>
   </div>
  </section>
  <section className="inventory container" id="cars"><div className="section-head"><div><span className="kicker">{t("اختياراتنا","NOTRE SÉLECTION")}</span><h2>{t("سيارات تستحق اهتمامك","Des véhicules qui méritent votre attention")}</h2><p>{t("تصفح أحدث السيارات المتوفرة لدى شركائنا.","Parcourez les dernières offres de nos partenaires.")}</p></div><a href="#cars" className="text-link">{t("عرض جميع السيارات","Voir tout")} <ArrowLeft size={16}/></a></div>
   <div className="car-grid">{filtered.map(car=><article className="car-card" key={car.id}><div className="car-photo"><img src={car.image} alt={car.name}/>{car.tag&&<span className="car-tag">{car.tag}</span>}<button className={saved.includes(car.id)?"heart saved":"heart"} onClick={()=>setSaved(s=>s.includes(car.id)?s.filter(x=>x!==car.id):[...s,car.id])} aria-label="Save"><Heart size={18} fill={saved.includes(car.id)?"currentColor":"none"}/></button></div><div className="car-info"><div className="car-title"><h3>{car.name}</h3><span>{car.year}</span></div><div className="car-meta"><span><Gauge size={15}/>{car.km}</span><span><Fuel size={15}/>{car.fuel}</span><span><Settings2 size={15}/>{car.gearbox}</span></div><div className="car-bottom"><div><small>{t("السعر","PRIX")}</small><strong>{money(car.price)}</strong></div><span className="location"><MapPin size={14}/>{car.location}</span></div><a className="car-details-link" href={`/vehicles/${car.id}`}>{t("عرض التفاصيل","Voir les détails")} <ArrowUpRight size={16}/></a></div></article>)}</div>
   {loading?<div className="empty">{t("جارٍ تحميل السيارات...","Chargement des véhicules...")}</div>:filtered.length===0&&<div className="empty">{t("لا توجد إعلانات سيارات منشورة حالياً. عُد لاحقاً للاطلاع على الجديد.","Aucune annonce publiée pour le moment. Revenez bientôt.")}</div>}
  </section>
  <section className="dealer-cta" id="dealer"><div className="container cta-inner"><div><span className="kicker light">{t("لأصحاب محلات السيارات","POUR LES PROFESSIONNELS")}</span><h2>{t("حوّل معرضك إلى وجهة رقمية.","Faites de votre showroom une vitrine digitale.")}</h2><p>{t("موقعك الخاص، سياراتك، وعملاؤك — كل شيء تحت سيطرتك من لوحة تحكم واحدة.","Votre propre site, vos véhicules et vos clients — gérez tout depuis un seul tableau de bord.")}</p><a className="primary-btn light-btn" href="/login">{t("تسجيل الدخول إلى فضاء التاجر","Accéder à votre espace")} <ArrowLeft size={18}/></a></div><div className="cta-art"><div className="outline-circle"/><CarFront size={180} strokeWidth={0.7}/><span>YOUR<br/>DEALERSHIP<br/>ONLINE.</span></div></div></section>
  <section className="features container" id="services"><div className="section-head"><div><span className="kicker">{t("لماذا نحن؟","POURQUOI NOUS")}</span><h2>{t("تجربة أسهل. قرار أوثق.","Une expérience simple. Un choix éclairé.")}</h2></div></div><div className="feature-grid"><div><BadgeCheck/><h3>{t("محلات موثوقة","Professionnels vérifiés")}</h3><p>{t("معلومات واضحة وتواصل مباشر مع البائع.","Des informations claires et un contact direct.")}</p></div><div><ShieldCheck/><h3>{t("تفاصيل دقيقة","Détails transparents")}</h3><p>{t("مواصفات وصور تساعدك على الاختيار.","Photos et caractéristiques pour mieux choisir.")}</p></div><div><Phone/><h3>{t("تواصل سريع","Contact rapide")}</h3><p>{t("تواصل مباشرة مع المحل عبر الهاتف أو واتساب.","Contactez directement le vendeur.")}</p></div></div></section>
  <footer id="contact"><div className="container footer-inner"><a className="brand footer-brand" href="#"><span className="brand-mark"><CarFront/></span><span>Auto<span>Pro</span><small>DZ</small></span></a><p>{t("حلول رقمية عصرية لمحلات السيارات في الجزائر.","Solutions digitales modernes pour les concessionnaires en Algérie.")}</p><div className="footer-bottom"><span>© 2026 AutoPro DZ</span><span>{t("صُنع بشغف في الجزائر","Fait avec passion en Algérie")} 🇩🇿</span></div></div></footer>
 </main>;
}
