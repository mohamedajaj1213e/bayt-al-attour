import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { BRAND, discountPercent, displaySize, money, previousPrice, SHOP_PHONE, totalStock, whatsappHref } from "./format";
import { Logo, useTheme } from "./theme";
import { recordVisit } from "./visitors";
import { useStore } from "./store";
import type { Product } from "./types";

export function useTitle(title: string) {
  useEffect(() => {
    document.title = title === BRAND ? title : `${title} · ${BRAND}`;
  }, [title]);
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

export function PricePair({
  price,
  previous,
  big = false,
}: {
  price: number;
  previous?: number;
  big?: boolean;
}) {
  const was = previousPrice(price, previous);
  if (!big) {
    return (
      <span className="price-pair">
        {was ? <s className="price-was">{money(was)}</s> : null}
        <strong className="price">{money(price)}</strong>
      </span>
    );
  }
  return (
    <span className="price-pair big">
      {was ? (
        <span className="price-line">
          <span className="price-label">السعر السابق</span>
          <s className="price-was">{money(was)}</s>
        </span>
      ) : null}
      <span className="price-line">
        {was ? <span className="price-label">السعر الحالي</span> : null}
        <strong className="price big">{money(price)}</strong>
      </span>
    </span>
  );
}

export function ProductFace({ name, image }: { name: string; image?: string }) {
  if (image) return <img src={image} alt={name} />;
  return <span className="nameplate">{name}</span>;
}

export function ProductCard({ product }: { product: Product }) {
  const { wishlist, toggleWish } = useStore();
  const wished = wishlist.includes(product.id);
  const stock = totalStock(product);
  const offer = displaySize(product);
  const off = discountPercent(offer.price, offer.previousPrice);
  return (
    <article className="pcard">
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
        {stock === 0 ? <span className="ribbon">نفد</span> : off > 0 ? <span className="ribbon gold">خصم {off}٪</span> : null}
        <Link to={`/product/${product.id}`} className="stage-link" aria-label={product.name}>
          <ProductFace name={product.name} image={product.image} />
        </Link>
      </div>
      <div className="pcard-body">
        <div className="pcard-row">
          <h3>
            <Link to={`/product/${product.id}`}>{product.name}</Link>
          </h3>
          <span className="meta">{product.gender}</span>
        </div>
        <div className="pcard-foot">
          <Link className="pcard-go" to={`/product/${product.id}`} aria-label={`عرض ${product.name}`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </Link>
          <PricePair price={offer.price} previous={offer.previousPrice} />
        </div>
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
      <Logo />
    </Link>
  );
}

function ThemeButton() {
  const { theme, toggle } = useTheme();
  const night = theme === "night";
  return (
    <button className="icon-btn" type="button" onClick={toggle} aria-label={night ? "الوضع النهاري" : "الوضع الليلي"}>
      {night ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.7" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M16 3a8 8 0 1 0 5 13 7 7 0 0 1-5-13z" fill="none" stroke="currentColor" strokeWidth="1.7" />
        </svg>
      )}
    </button>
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
            <ThemeButton />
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
        <div className="wrap foot-bottom">
          <strong>توصيل في إدلب وحلب</strong>
          <span>© {new Date().getFullYear()} {BRAND}</span>
          <a href={`tel:${SHOP_PHONE}`} dir="ltr">{SHOP_PHONE}</a>
          <a href={whatsappHref()} target="_blank" rel="noreferrer">واتساب</a>
        </div>
      </footer>
    </>
  );
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      <p>{text}</p>
      {action}
    </div>
  );
}
