import { Link } from "react-router-dom";
import { publicUrl } from "../format";
import { ProductCard, useTitle } from "../ui";
import { useStore } from "../store";

const notes = ["عود كمبودي", "ورد الطائف", "مسك حرير", "عنبر رمادي", "زعفران", "ياسمين دمشقي", "بخور المجلس", "خشب الصندل", "فانيلا"];

const quotes = [
  { name: "نورة القحطاني", city: "الرياض", text: "ورد الطائف أثبت عطر أهديته، والتغليف كان قطعة لوحده." },
  { name: "عبدالله الشمري", city: "جدة", text: "عود السلطان حضوره ثقيل بأدب. مناسب للمجالس دون أن يضيقها." },
  { name: "لينا الحسن", city: "الخبر", text: "مسك الحرير يومي وناعم، لا يزعج في الدوام ويبقى قريباً." },
];

export function Home() {
  useTitle("بيت العطور");
  const { products } = useStore();

  return (
    <div className="page">
      <section className="hero">
        <div className="hero-watermark" aria-hidden="true">
          بيت
        </div>
        <div className="wrap">
          <div className="hero-copy">
            <p className="eyebrow light">دار عطور خاصة · إدلب</p>
            <h1 className="hero-logo">
              <img src={publicUrl("logo.png")} alt="بيت العطور" />
            </h1>
            <p className="lede">
              عطور تُركَّب على مهل، من عود معتّق وورد طائفي ومسك حرير. لكل زجاجة حضور، ولكل بشرة ذاكرة.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-gold" to="/shop">
                تسوّق المجموعة
              </Link>
              <Link className="btn btn-ghost" to="/about">
                قصتنا
              </Link>
            </div>
            <ul className="hero-points">
              <li>ثبات طويل</li>
              <li>تغليف هدية</li>
              <li>شحن خلال ٤٨ ساعة</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...notes, ...notes].map((note, index) => (
            <span key={`${note}-${index}`}>
              {note}
              <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="wrap">
          <Link className="watches-band" to="/watches">
            <div>
              <p className="eyebrow">قسم الساعات</p>
              <h2>الساعات</h2>
              <p className="soon-line">قيد التطوير مستقبلاً</p>
            </div>
            <svg className="watch-mark" viewBox="0 0 120 160" aria-hidden="true">
              <rect x="46" y="4" width="28" height="36" rx="6" fill="#c4a36a" />
              <rect x="46" y="120" width="28" height="36" rx="6" fill="#c4a36a" />
              <circle cx="60" cy="80" r="46" fill="#14110e" />
              <circle cx="60" cy="80" r="38" fill="#f6f0e7" />
              <circle cx="60" cy="80" r="3" fill="#14110e" />
              <path d="M60 80 V52" stroke="#14110e" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M60 80 L78 92" stroke="#8a6232" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
          </Link>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">المتجر</p>
              <h2>العطور</h2>
            </div>
            <Link to="/shop" className="text-link">
              عرض المتجر
            </Link>
          </div>
          {products.length === 0 ? (
            <p>لا توجد عطور بعد. يمكن للموظف إضافتها من لوحة التحكم.</p>
          ) : (
            <div className="grid-products">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="wrap story">
          <div className="story-copy">
            <p className="eyebrow">الدار</p>
            <h2>نصنع العطر كما تُصنع الضيافة</h2>
            <p>
              في بيت العطور لا نطارد الموضة العابرة. نبدأ من مادة نعرف أصلها: عود، ورد، مسك، عنبر. ثم نترك التركيبة حتى تهدأ، ونسكبها في زجاجة تُهدى مغلقة.
            </p>
            <p>كل عطر هنا بتركيز عالٍ، ويُراجع المخزون يدوياً من لوحة الموظف حتى لا نعد بما نفد.</p>
            <Link className="btn btn-dark" to="/about">
              اقرأ الحكاية
            </Link>
          </div>
          <blockquote className="story-quote">العطر ذاكرة تُرتدى.</blockquote>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap reasons">
          {[
            ["٠١", "دفعات صغيرة", "نركّب كميات محدودة حتى تبقى النوتة واضحة ولا تبهت في المخزن."],
            ["٠٢", "ثبات يُلمس", "التركيز العالي يبقى على القماش والجلد، لا على الهواء وحده."],
            ["٠٣", "هدية جاهزة", "صندوق متين وبطاقة إهداء. التغليف يُضاف عند إتمام الطلب."],
          ].map(([index, title, text]) => (
            <article key={index} className="reason">
              <span>{index}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">من البيوت</p>
              <h2>قالوا عن العطر</h2>
            </div>
          </div>
          <div className="quotes">
            {quotes.map((quote) => (
              <figure key={quote.name} className="quote">
                <blockquote>{quote.text}</blockquote>
                <figcaption>
                  {quote.name}
                  <span>{quote.city}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section tight">
        <div className="wrap cta-band">
          <div>
            <p className="eyebrow light">ابدأ من نوتة</p>
            <h2>جاهز لعطر يشبه مجلسك؟</h2>
          </div>
          <div className="hero-actions">
            <Link className="btn btn-gold" to="/shop">
              تسوّق المجموعة
            </Link>
            <Link className="btn btn-ghost" to="/track">
              تتبع طلبك
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
