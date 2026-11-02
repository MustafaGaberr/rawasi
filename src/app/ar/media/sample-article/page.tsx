import type { Metadata } from "next";
import {
  Breadcrumb,
  EditorialImage,
  MediaCard,
  ActionLink,
} from "@/components/ui";
import { media } from "@/lib/content";
export const metadata: Metadata = { title: "الإنسان أولًا: نموذج تحريري" };
export default async function Article({
  searchParams,
}: {
  searchParams: Promise<{ story?: string }>;
}) {
  const { story } = await searchParams;
  const item = media.find((m) => m.id === story) ?? media[0];
  return (
    <>
      <header className="container article-header">
        <Breadcrumb
          current="نموذج تحريري"
          parent={{ label: "المركز الإعلامي", href: "/ar/media" }}
        />
        <div className="article-labels">
          <span>{item.category}</span>
          <span>محتوى توضيحي للتصميم</span>
        </div>
        <h1>{item.title}</h1>
        <p>{item.summary}</p>
        <div className="article-meta">
          <span>رواسي العقارية · معاينة تحريرية</span>
          <span>{item.reading}</span>
        </div>
      </header>
      <div className="container article-cover">
        <EditorialImage
          src={item.image}
          alt="صورة توضيحية للمقال وليست توثيقًا لحدث أو مشروع"
          priority
        />
      </div>
      <article className="article-body">
        <p className="article-disclaimer">
          نموذج محتوى لعرض قالب المقال. لا يمثل إعلانًا للشركة أو خبرًا منشورًا
          أو وصفًا معتمدًا لمشروع فعلي.
          {item.category === "فيديو" &&
            " هذه معاينة لفئة الفيديو فقط؛ لم يُرفق ملف فيديو رسمي."}
        </p>
        <p className="article-lead">
          تبدأ علاقتنا بالمكان من التفاصيل الصغيرة: الضوء الذي يعبر النافذة،
          والمسافة بين المنزل والممشى، والهدوء الذي يمنح اليوم إيقاعه الخاص.
        </p>
        <p>
          عندما نفكر في بيئة عمرانية، لا تكفي قراءة حدود الأرض وحدها. نحتاج إلى
          فهم علاقتها بمحيطها، والطريقة التي سيستخدم بها الناس مساحاتها، وكيف
          يمكن للتخطيط أن يجعل الحركة اليومية أبسط وأكثر راحة.
        </p>
        <h2>المساحة التي تستجيب للحياة</h2>
        <p>
          تمنح المساحات المدروسة الإنسان فرصة للاختيار. فالانتقال من الداخل إلى
          الخارج، ووضوح المداخل، وتدرج المساحات المشتركة، كلها قرارات تؤثر في
          طريقة استخدام المكان، حتى حين لا نلاحظها مباشرة.
        </p>
        <blockquote>
          قيمة المكان تبدأ من قدرته على احتضان تفاصيل الحياة اليومية.
        </blockquote>
        <h2>التفاصيل تصنع التجربة</h2>
        <p>
          لا تنفصل العمارة عن محيطها. الظل، والممرات، ونسب الفتحات، وعلاقة
          المباني بالفراغات، عناصر تصوغ التجربة مجتمعة. ويتيح النظر إليها مبكرًا
          بناء تصور أكثر اتزانًا للاستخدام.
        </p>
        <ul>
          <li>فهم احتياجات من سيعيش في المكان أو يعمل به.</li>
          <li>الاهتمام بسهولة الوصول ووضوح الحركة.</li>
          <li>التوازن بين الخصوصية والمساحات المشتركة.</li>
        </ul>
        <h2>رؤية تبدأ بالسؤال</h2>
        <p>
          قبل الوصول إلى صورة المشروع، يبقى السؤال الأهم: ما الذي يحتاجه هذا
          المكان ليصبح جزءًا أفضل من حياة الناس؟ هذه القراءة التوضيحية تقترح
          مساحة لحوار معماري في المركز الإعلامي المستقبلي لرواسي.
        </p>
        <div className="article-end">
          <span>نهاية النموذج التحريري</span>
          <ActionLink href="/ar/media" secondary>
            العودة إلى المركز الإعلامي
          </ActionLink>
        </div>
      </article>
      <section className="container section-space">
        <div className="section-heading">
          <h2>قراءات أخرى في المكان.</h2>
          <p>نماذج محتوى مقترحة لاستكشاف القالب التحريري.</p>
        </div>
        <div className="related-grid">
          {media
            .filter((m) => m.id !== item.id)
            .slice(0, 2)
            .map((m) => (
              <MediaCard item={m} key={m.id} />
            ))}
        </div>
      </section>
    </>
  );
}
