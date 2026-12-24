import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import LanguageToggle from "./LanguageToggle";
import { Mark } from "./ui/icons";
import { coverLinks, isActive, isAppPath, moreLinks, siteLinks } from "./shell/nav";
import { useSiteLanguage } from "../utils/siteLanguageContext";
import { useT } from "../hooks/useT";
import { supabase } from "../utils/supabase";
import { signOutSession } from "../services/backend/sessionService";

export default function Navbar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { languageMode, setLanguageMode } = useSiteLanguage();
  const t = useT();
  const [user, setUser] = useState(null);
  const [strip, setStrip] = useState(false);
  const menuRef = useRef(null);
  const inApp = isAppPath(pathname);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const onScroll = () => setStrip(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = () => menuRef.current?.close();

  const signOut = async () => {
    closeMenu();
    await signOutSession();
    navigate("/signin");
  };

  const barLinks = inApp ? coverLinks.slice(0, 5) : siteLinks;

  const menuGroup = (title, links) => (
    <section>
      <h2>{title}</h2>
      <ul>
        {links.map((item) => (
          <li key={item.path}>
            <Link to={item.path} onClick={closeMenu} aria-current={isActive(item.path, pathname) ? "page" : undefined}>
              {t(...item.label)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );

  return (
    <>
      <header className="nav on-tarp" data-strip={strip || pathname === "/get-protected" || pathname === "/profile" || undefined}>
        <div className="wrap nav-in">
          <Link to="/" className="nav-logo" aria-label="GigShield, home">
            <Mark size={36} />
            <span>GigShield</span>
          </Link>

          <nav className="nav-links" aria-label={t("Main", "मुख्य", "Main")}>
            {barLinks.map((item) => (
              <Link key={item.path} to={item.path} aria-current={isActive(item.path, pathname) ? "page" : undefined}>
                {t(...item.label)}
              </Link>
            ))}
          </nav>

          <div className="nav-end">
            <span className="nav-lang">
              <LanguageToggle languageMode={languageMode} setLanguageMode={setLanguageMode} />
            </span>
            {inApp ? (
              <Link to="/profile" className="nav-quiet">
                {t("Profile", "प्रोफ़ाइल", "Profile")}
              </Link>
            ) : (
              <Link to="/dashboard" className="nav-quiet">
                {t("My cover", "मेरा कवर", "Mera cover")}
              </Link>
            )}
            {!inApp && pathname !== "/get-protected" ? (
              <Link to="/get-protected" className="btn btn-rope btn-sm nav-cta">
                {t("Get covered", "कवर लें", "Cover lo")}
              </Link>
            ) : null}
            <button type="button" className="nav-menu" aria-haspopup="dialog" aria-label={t("Menu", "मेन्यू", "Menu")} onClick={() => menuRef.current?.showModal()}>
              <Menu size={22} strokeWidth={2.5} aria-hidden="true" />
              <span>{t("Menu", "मेन्यू", "Menu")}</span>
            </button>
          </div>
        </div>
      </header>

      <dialog
        ref={menuRef}
        className="menu tarp on-tarp"
        aria-label={t("Menu", "मेन्यू", "Menu")}
        onClick={(event) => event.target === menuRef.current && closeMenu()}
      >
        <div className="menu-in">
          <div className="menu-top">
            <Link to="/" className="nav-logo" onClick={closeMenu}>
              <Mark size={36} />
              <span>GigShield</span>
            </Link>
            <button type="button" className="nav-menu" onClick={closeMenu}>
              <X size={22} strokeWidth={2.5} aria-hidden="true" />
              <span>{t("Close", "बंद करें", "Close")}</span>
            </button>
          </div>

          <div className="menu-groups">
            {menuGroup(t("GigShield", "GigShield", "GigShield"), siteLinks)}
            {menuGroup(t("Your cover", "आपका कवर", "Aapka cover"), coverLinks)}
            {menuGroup(t("Behind the scenes", "पर्दे के पीछे", "Parde ke peeche"), moreLinks)}
          </div>

          <div className="menu-foot">
            <LanguageToggle languageMode={languageMode} setLanguageMode={setLanguageMode} fullWidth />
            <div className="menu-actions">
              <Link to="/get-protected" className="btn btn-rope" onClick={closeMenu}>
                {t("Get covered", "कवर लें", "Cover lo")}
              </Link>
              {user ? (
                <button type="button" className="btn btn-line" onClick={signOut}>
                  {t("Sign out", "साइन आउट", "Sign out")}
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
