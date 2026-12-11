import { useEffect, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { fromPrice, money, publicUrl, SHOP_CITY, SHOP_PHONE, totalStock, whatsappHref } from "./format";
import { recordVisit } from "./visitors";
import { useStore } from "./store";
import type { Product } from "./types";

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title === "بيت العطور" ? title : `${title} · بيت العطور`;
  }, [title]);
}

export function Bottle({
  accent,
  title,
  large = false,
}: {
  accent: string;
  title?: string;
  large?: boolean;
}) {
  return (
    <div className={large ? "bottle bottle-lg" : "bottle"} style={{ "--liquid": accent } as CSSProperties}>
      <div className="cap" />
      <div className="neck" />
      <div className="glass">
        <i className="shine" />
        {title && (
          <div className="label">
            <small>بيت العطور</small>
            <strong>{title}</strong>
          </div>
        )}
      </div>
      <i className="bottle-shadow" />
    </div>
  );
}

function Heart({ filled }: { filled: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 20s-7-4.4-7-9a4 4 0 0 1 7-2 4 4 0 0 1 7 2c0 4.6-7 9-7 9z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

function Bag() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 8h12l-1 12H7L6 8z" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWish } = useStore();
  const wished = wishlist.includes(product.id);
  const stock = totalStock(product);
  return (
    <article className="pcard" style={{ "--liquid": product.accent } as CSSProperties}>
      <div className={`stage ${product.image ? "has-photo" : ""}`}>
        <button
          className={wished ? "wish on" : "wish"}
          type="button"
          aria-pressed={wished}
          aria-label={wished ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
          onClick={() => toggleWish(product.id)}
        >
          <Heart filled={wished} />
        </button>
        {stock === 0 && <span className="ribbon">نفد</span>}
        {stock > 0 && product.bestseller && <span className="ribbon gold">الأكثر طلباً</span>}
        <Link to={`/product/${product.id}`} className="stage-link" aria-label={product.name}>
          {product.image ? (
            <img src={product.image} alt="" />
          ) : (
            <Bottle accent={product.accent} title={product.name} />
          )}
        </Link>
      </div>
      <div className="pcard-body">
        <p className="meta">
          {product.category} · {product.gender}
        </p>
        <h3>
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="sub">{product.subtitle}</p>
        <p className="price">يبدأ من {money(fromPrice(product))}</p>
      </div>
    </article>
  );
}

export function Qty({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="qty">
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} aria-label="إنقاص الكمية">
        −
      </button>
      <span>{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="زيادة الكمية">
        +
      </button>
    </div>
  );
}

function Brand() {
  return (
    <Link to="/" className="brand">
      <img src={publicUrl("logo.png")} alt="بيت العطور" />
    </Link>
  );
}

export function Layout() {
  const { cart, wishlist } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const count = cart.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    recordVisit();
  }, []);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const search = (event: FormEvent) => {
    event.preventDefault();
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
    setOpen(false);
  };

  return (
    <>
      <a className="skip" href="#main">
        تخطي إلى المحتوى
      </a>
      <header className="site-header">
        <div className="announce">توصيل داخل إدلب · تغليف هدية متاح · ثبات يدوم</div>
        <div className="nav wrap">
          <button
            className="icon-btn menu-btn"
            type="button"
            aria-expanded={open}
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            onClick={() => setOpen((value) => !value)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.7" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="1.7" />
              )}
            </svg>
          </button>
          <Brand />
          <nav className="desk-links" aria-label="الأساسي">
            <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              الرئيسية
            </NavLink>
            <NavLink to="/shop" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              العطور
            </NavLink>
            <NavLink to="/watches" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              الساعات
            </NavLink>
            <NavLink to="/about" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              قصتنا
            </NavLink>
            <NavLink to="/contact" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
              تواصل
            </NavLink>
          </nav>
          <div className="nav-tools">
            <form className="desk-search" onSubmit={search}>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث عن عطر أو نوتة"
                aria-label="بحث"
              />
            </form>
            <Link to="/wishlist" className="icon-btn" aria-label="المفضلة">
              <Heart filled={false} />
              {wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
            </Link>
            <Link to="/cart" className="icon-btn" aria-label="السلة">
              <Bag />
              {count > 0 && <span className="badge">{count}</span>}
            </Link>
            <Link to="/staff" className="staff-link">
              الموظف
            </Link>
          </div>
        </div>
        {open && (
          <div className="mobile-panel wrap">
            <form onSubmit={search}>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="ابحث عن عطر أو نوتة"
                aria-label="بحث"
              />
            </form>
            <NavLink to="/" end onClick={() => setOpen(false)}>
              الرئيسية
            </NavLink>
            <NavLink to="/shop" onClick={() => setOpen(false)}>
              العطور
            </NavLink>
            <NavLink to="/watches" onClick={() => setOpen(false)}>
              الساعات
            </NavLink>
            <NavLink to="/about" onClick={() => setOpen(false)}>
              قصتنا
            </NavLink>
            <NavLink to="/contact" onClick={() => setOpen(false)}>
              تواصل
            </NavLink>
            <NavLink to="/track" onClick={() => setOpen(false)}>
              تتبع الطلب
            </NavLink>
            <NavLink to="/staff" onClick={() => setOpen(false)}>
              دخول الموظف
            </NavLink>
          </div>
        )}
      </header>
      <main id="main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="wrap foot-grid">
          <div>
            <Brand />
            <p className="foot-lead">دار عطور عربية. نركّب على مهل، ونغلّف بما يليق بالهدية.</p>
          </div>
          <div>
            <h2>التسوق</h2>
            <Link to="/shop">العطور</Link>
            <Link to="/watches">الساعات</Link>
            <Link to="/wishlist">المفضلة</Link>
            <Link to="/cart">السلة</Link>
          </div>
          <div>
            <h2>الخدمة</h2>
            <Link to="/track">تتبع الطلب</Link>
            <Link to="/contact">تواصل معنا</Link>
            <Link to="/about">قصة الدار</Link>
            <Link to="/staff">دخول الموظف</Link>
          </div>
          <div>
            <h2>الدار</h2>
            <p>{SHOP_CITY}</p>
            <p>السبت – الخميس · ٤ عصراً – ١٠ مساءً</p>
            <a href={`tel:${SHOP_PHONE}`} dir="ltr">{SHOP_PHONE}</a>
            <a href={whatsappHref()} target="_blank" rel="noreferrer">واتساب</a>
          </div>
        </div>
        <div className="wrap foot-bottom">
          <span>© {new Date().getFullYear()} بيت العطور</span>
          <span>نسخة عرض — الطلبات تُحفظ في لوحة الموظف على هذا الجهاز</span>
        </div>
      </footer>
    </>
  );
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <Bottle accent="#b8956c" title="بيت العطور" />
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </div>
  );
}
