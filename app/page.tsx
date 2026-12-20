"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowUpRight, BadgeCheck, CarFront, ChevronDown, Gauge, Heart, Languages, MapPin, Menu, Search, Settings2, ShieldCheck, SlidersHorizontal, Sparkles, Phone, Fuel, CalendarDays, X } from "lucide-react";

type Car = { id:number; name:string; year:number; price:number; km:string; fuel:string; gearbox:string; location:string; image:string; tag?:string; category:string };
const cars:Car[] = [
 {id:1,name:"Hyundai Tucson Premium",year:2023,price:5850000,km:"18,000 كم",fuel:"بنزين",gearbox:"أوتوماتيك",location:"الجزائر العاصمة",image:"https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1100&q=85",tag:"مميزة",category:"SUV"},
 {id:2,name:"Volkswagen Golf 8",year:2022,price:6200000,km:"32,000 كم",fuel:"بنزين",gearbox:"أوتوماتيك",location:"سطيف",image:"https://images.unsplash.com/photo-1542282088-72c9c27ed0cd?auto=format&fit=crop&w=1100&q=85",tag:"وصل حديثاً",category:"Berline"},
 {id:3,name:"Dacia Duster Journey",year:2024,price:4950000,km:"7,500 كم",fuel:"ديزل",gearbox:"يدوي",location:"وهران",image:"https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1100&q=85",category:"SUV"},
 {id:4,name:"Peugeot 208 Allure",year:2021,price:3650000,km:"44,000 كم",fuel:"بنزين",gearbox:"يدوي",location:"قسنطينة",image:"https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1100&q=85",category:"Citadine"},
 {id:5,name:"Toyota Corolla",year:2023,price:5700000,km:"21,000 كم",fuel:"بنزين",gearbox:"أوتوماتيك",location:"البليدة",image:"https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=1100&q=85",category:"Berline"},
 {id:6,name:"Kia Sportage GT Line",year:2022,price:6100000,km:"29,000 كم",fuel:"ديزل",gearbox:"أوتوماتيك",location:"تيزي وزو",image:"https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1100&q=85",category:"SUV"}
];
const money=(n:number)=>new Intl.NumberFormat("fr-DZ").format(n)+" دج";

export default function Home(){
 const [lang,setLang]=useState<"ar"|"fr">("ar");
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState("all");
 const [menu,setMenu]=useState(false);
 const [saved,setSaved]=useState<number[]>([]);
 const fr=lang==="fr";
 const t=(ar:string,frText:string)=>fr?frText:ar;
 const filtered=useMemo(()=>cars.filter(c=>(c.name.toLowerCase().includes(query.toLowerCase())||c.location.toLowerCase().includes(query.toLowerCase()))&&(category==="all"||c.category===category)),[query,category]);
 return <main className={fr?"site french":"site"} dir={fr?"ltr":"rtl"}>
  <header className="topbar"><div className="container nav">
   <a className="brand" href="#"><span className="brand-mark"><CarFront size={23}/></span><span>Auto<span>Pro</span><small>DZ</small></span></a>
   <nav className={menu?"nav-links open":"nav-links"}><a href="#cars">{t("السيارات","Véhicules")}</a><a href="#services">{t("خدماتنا","Services")}</a><a href="#about">{t("من نحن","À propos")}</a><a href="#contact">{t("اتصل بنا","Contact")}</a></nav>
   <div className="nav-actions"><button className="lang" onClick={()=>setLang(fr?"ar":"fr")}><Languages size={16}/>{fr?"العربية":"FR"}</button><a className="dealer-link" href="#dealer">{t("فضاء التاجر","Espace vendeur")} <ArrowUpRight size={16}/></a><button className="menu-btn" onClick={()=>setMenu(!menu)} aria-label="Menu">{menu?<X/>:<Menu/>}</button></div>
  </div></header>
  <section className="hero"><div className="hero-shade"/><div className="container hero-content">
   <div className="eyebrow"><span/> {t("وجهتك لشراء سيارتك القادمة","VOTRE PROCHAINE VOITURE COMMENCE ICI")}</div>
   <h1>{t("اعثر على السيارة","Trouvez votre")}<br/><em>{t("التي تستحقها.","prochaine voiture.")}</em></h1>
   <p>{t("اكتشف مجموعة مختارة من السيارات الجديدة والمستعملة لدى وكلاء ومحلات موثوقة في الجزائر.","Découvrez une sélection de véhicules neufs et d’occasion auprès de professionnels en Algérie.")}</p>
   <a className="primary-btn" href="#cars">{t("اكتشف السيارات","Découvrir les véhicules")} <ArrowLeft size={18}/></a>
   <div className="hero-stats"><div><b>+250</b><span>{t("سيارة معروضة","Véhicules")}</span></div><div><b>48</b><span>{t("محل شريك","Concessionnaires")}</span></div><div><b>58</b><span>{t("ولاية","Wilayas")}</span></div></div>
  </div><div className="hero-caption"><span>01 / 03</span><span>{t("اكتشف. اختر. انطلق.","DÉCOUVREZ. CHOISISSEZ. PARTEZ.")}</span></div></section>
  <section className="search-wrap container"><div className="search-heading"><div><span className="kicker">{t("بحث ذكي","RECHERCHE INTELLIGENTE")}</span><h2>{t("ما السيارة التي تبحث عنها؟","Quelle voiture recherchez-vous ?")}</h2></div><span className="search-icon"><SlidersHorizontal/></span></div>
   <div className="search-panel"><label className="search-field"><Search size={19}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t("الماركة، الموديل أو الولاية...","Marque, modèle ou wilaya...")}/></label><label className="select-field"><span>{t("الفئة","Catégorie")}</span><select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">{t("جميع الفئات","Toutes catégories")}</option><option value="SUV">SUV</option><option value="Berline">{t("سيدان","Berline")}</option><option value="Citadine">{t("مدنية","Citadine")}</option></select><ChevronDown size={16}/></label><button className="search-btn" onClick={()=>document.getElementById("cars")?.scrollIntoView({behavior:"smooth"})}><Search size={18}/>{t("ابحث الآن","Rechercher")}</button></div>
  </section>
  <section className="inventory container" id="cars"><div className="section-head"><div><span className="kicker">{t("اختياراتنا","NOTRE SÉLECTION")}</span><h2>{t("سيارات تستحق اهتمامك","Des véhicules qui méritent votre attention")}</h2><p>{t("تصفح أحدث السيارات المتوفرة لدى شركائنا.","Parcourez les dernières offres de nos partenaires.")}</p></div><a href="#cars" className="text-link">{t("عرض جميع السيارات","Voir tout")} <ArrowLeft size={16}/></a></div>
   <div className="car-grid">{filtered.map(car=><article className="car-card" key={car.id}><div className="car-photo"><img src={car.image} alt={car.name}/>{car.tag&&<span className="car-tag">{car.tag}</span>}<button className={saved.includes(car.id)?"heart saved":"heart"} onClick={()=>setSaved(s=>s.includes(car.id)?s.filter(x=>x!==car.id):[...s,car.id])} aria-label="Save"><Heart size={18} fill={saved.includes(car.id)?"currentColor":"none"}/></button></div><div className="car-info"><div className="car-title"><h3>{car.name}</h3><span>{car.year}</span></div><div className="car-meta"><span><Gauge size={15}/>{car.km}</span><span><Fuel size={15}/>{car.fuel}</span><span><Settings2 size={15}/>{car.gearbox}</span></div><div className="car-bottom"><div><small>{t("السعر","PRIX")}</small><strong>{money(car.price)}</strong></div><span className="location"><MapPin size={14}/>{car.location}</span></div></div></article>)}</div>
   {filtered.length===0&&<div className="empty">{t("لا توجد سيارات مطابقة لبحثك.","Aucun véhicule ne correspond à votre recherche.")}</div>}
  </section>
  <section className="dealer-cta" id="dealer"><div className="container cta-inner"><div><span className="kicker light">{t("لأصحاب محلات السيارات","POUR LES PROFESSIONNELS")}</span><h2>{t("حوّل معرضك إلى وجهة رقمية.","Faites de votre showroom une vitrine digitale.")}</h2><p>{t("موقعك الخاص، سياراتك، وعملاؤك — كل شيء تحت سيطرتك من لوحة تحكم واحدة.","Votre propre site, vos véhicules et vos clients — gérez tout depuis un seul tableau de bord.")}</p><a className="primary-btn light-btn" href="#contact">{t("اكتشف حلولنا للتجار","Découvrir nos solutions")} <ArrowLeft size={18}/></a></div><div className="cta-art"><div className="outline-circle"/><CarFront size={180} strokeWidth={0.7}/><span>YOUR<br/>DEALERSHIP<br/>ONLINE.</span></div></div></section>
  <section className="features container" id="services"><div className="section-head"><div><span className="kicker">{t("لماذا نحن؟","POURQUOI NOUS")}</span><h2>{t("تجربة أسهل. قرار أوثق.","Une expérience simple. Un choix éclairé.")}</h2></div></div><div className="feature-grid"><div><BadgeCheck/><h3>{t("محلات موثوقة","Professionnels vérifiés")}</h3><p>{t("معلومات واضحة وتواصل مباشر مع البائع.","Des informations claires et un contact direct.")}</p></div><div><ShieldCheck/><h3>{t("تفاصيل دقيقة","Détails transparents")}</h3><p>{t("مواصفات وصور تساعدك على الاختيار.","Photos et caractéristiques pour mieux choisir.")}</p></div><div><Phone/><h3>{t("تواصل سريع","Contact rapide")}</h3><p>{t("تواصل مباشرة مع المحل عبر الهاتف أو واتساب.","Contactez directement le vendeur.")}</p></div></div></section>
  <footer id="contact"><div className="container footer-inner"><a className="brand footer-brand" href="#"><span className="brand-mark"><CarFront/></span><span>Auto<span>Pro</span><small>DZ</small></span></a><p>{t("حلول رقمية عصرية لمحلات السيارات في الجزائر.","Solutions digitales modernes pour les concessionnaires en Algérie.")}</p><div className="footer-bottom"><span>© 2026 AutoPro DZ</span><span>{t("صُنع بشغف في الجزائر","Fait avec passion en Algérie")} 🇩🇿</span></div></div></footer>
 </main>;
}
