import { Reveal } from "./reveal";
const news = [
  { t: "عنوان خبر مؤقت عن توقيع مذكرة تعاون لتطوير مشروع جديد", img: "/images/ph10.jpg" },
  { t: "عنوان خبر مؤقت عن حصول الشركة على جائزة في الجودة", img: "/images/ph11.jpg" },
  { t: "عنوان خبر مؤقت عن تكريم الرئيس التنفيذي", img: "/images/ph12.jpg" },
];
export function RtNews() {
  return (
    <section className="rt-news">
      <div className="rt-wrap">
        <Reveal><p className="rt-eyebrow">المزيد حول رواسي</p></Reveal>
        <Reveal delay={80}><h2 className="rt-h2">كن على اطلاع على <em>آخر الأخبار</em></h2></Reveal>
        <div className="rt-news-grid">
          {news.map((n, k) => (
            <Reveal key={k} delay={k * 100} className="rt-news-card">
              <a href="#"><img src={n.img} alt="" loading="lazy" /><h3>{n.t}</h3></a>
            </Reveal>
          ))}
        </div>
        <div className="rt-center"><a className="rt-btn" href="#">تصفح المركز الإعلامي</a></div>
      </div>
    </section>
  );
}
