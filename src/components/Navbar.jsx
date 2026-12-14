import { Home, User, Folder, Mail, ChevronDown, Check, LogOut } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaGithub, FaApple, FaUserCircle } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  GithubAuthProvider,
  OAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { useLang } from "../context/LanguageContext";
import { translations } from "../i18n";

const firebaseConfig = {
  apiKey: "AIzaSyAF5gfQJtDGygipcclUBiaUeZuZfVlOS-o",
  authDomain: "about-me-f226c.firebaseapp.com",
  projectId: "about-me-f226c",
  storageBucket: "about-me-f226c.firebasestorage.app",
  messagingSenderId: "602403326497",
  appId: "1:602403326497:web:8519df0d01dad132d5b160",
};
const auth = firebaseConfig.apiKey ? getAuth(initializeApp(firebaseConfig)) : null;
const providers = {
  google: new GoogleAuthProvider(),
  github: new GithubAuthProvider(),
  apple: new OAuthProvider("apple.com"),
};

const triggerCls = "btn rounded-full bg-base-300 hover:bg-base-content/20 border-none gap-2 font-medium normal-case";

function Dropdown({
  align = "right",
  width = "w-44",
  trigger,
  children,
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      {trigger({ open, toggle: () => setOpen((v) => !v) })}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className={`absolute top-full mt-2 z-[60] ${align === "left" ? "left-0" : "right-0"
              } ${width} max-h-72 overflow-y-auto rounded-2xl p-1.5
              bg-base-100/80 backdrop-blur-xl border border-white/10 shadow-xl`}
          >
            {children({ close: () => setOpen(false) })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const accounts = [
  { id: "github", label: "GitHub", icon: <FaGithub className="text-xl" /> },
  { id: "google", label: "Google", icon: <FcGoogle className="text-xl" /> },
  { id: "apple", label: "Apple", icon: <FaApple className="text-xl" /> },
];

const SILENT = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

const errorText = (code) =>
({
  "auth/account-exists-with-different-credential":
    "This email is already used with another sign-in method.",
  "auth/popup-blocked": "Popup was blocked. Allow popups and try again.",
  "auth/unauthorized-domain":
    "This domain is not authorized in Firebase settings.",
}[code] || "Sign-in failed. Please try again.");

function AccountMenu({ showLabel = true }) {
  const [user, setUser] = useState(auth?.currentUser ?? null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!auth) return;
    return onAuthStateChanged(auth, setUser);
  }, []);

  const login = async (id, close) => {
    setError("");
    if (!auth) {
      setError("Firebase is not configured. Add keys to the .env file.");
      return;
    }
    setBusy(true);
    try {
      await signInWithPopup(auth, providers[id]);
      close();
    } catch (e) {
      if (!SILENT.includes(e.code)) setError(errorText(e.code));
    } finally {
      setBusy(false);
    }
  };

  const logout = async (close) => {
    if (auth) await signOut(auth);
    close();
  };

  return (
    <Dropdown
      width="w-64"
      align="right"
      trigger={({ open, toggle }) => (
        <button onClick={toggle} className={triggerCls}>
          {user?.photoURL ? (
            <img
              src={user.photoURL}
              alt=""
              referrerPolicy="no-referrer"
              className="w-6 h-6 rounded-full"
            />
          ) : (
            <FaUserCircle className="text-xl" />
          )}
          {showLabel && (
            <span className="text-sm max-w-24 truncate">
              {user ? user.displayName?.split(" ")[0] || "Account" : "Accounts"}
            </span>
          )}
          {/* strelka olib tashlandi */}
        </button>
      )}
    >
      {({ close }) =>
        user ? (
          /* ===== AKKAUNT QISMI ===== */
          <div className="flex flex-col items-center gap-2 p-3 text-center">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full"
              />
            ) : (
              <FaUserCircle className="text-6xl opacity-50" />
            )}
            <div className="w-full min-w-0">
              <p className="font-semibold truncate">{user.displayName}</p>
              <p className="text-xs opacity-60 truncate">{user.email}</p>
            </div>
            <button
              onClick={() => logout(close)}
              className="btn btn-sm btn-error btn-outline rounded-full w-full mt-1 gap-2"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-1">
            {accounts.map((acc) => (
              <button
                key={acc.id}
                disabled={busy}
                onClick={() => login(acc.id, close)}
                className="flex items-center gap-3 rounded-xl p-3
                  hover:bg-white/10 transition disabled:opacity-50"
              >
                {acc.icon}
                <span>{acc.label}</span>
              </button>
            ))}
            {error && <p className="text-xs text-error px-3 py-1">{error}</p>}
          </div>
        )
      }
    </Dropdown>
  );
}

const languages = [
  { code: "en", label: "English", flag: "https://flagcdn.com/w40/us.png" },
  { code: "uz", label: "O‘zbek", flag: "https://flagcdn.com/w40/uz.png" },
  { code: "ru", label: "Русский", flag: "https://flagcdn.com/w40/ru.png" },
  { code: "tr", label: "Türkçe", flag: "https://flagcdn.com/w40/tr.png" },
  { code: "de", label: "Deutsch", flag: "https://flagcdn.com/w40/de.png" },
  { code: "fr", label: "Français", flag: "https://flagcdn.com/w40/fr.png" },
  { code: "es", label: "Español", flag: "https://flagcdn.com/w40/es.png" },
  { code: "it", label: "Italiano", flag: "https://flagcdn.com/w40/it.png" },
  { code: "pt", label: "Português", flag: "https://flagcdn.com/w40/pt.png" },
  { code: "ar", label: "العربية", flag: "https://flagcdn.com/w40/sa.png" },
  { code: "hi", label: "हिन्दी", flag: "https://flagcdn.com/w40/in.png" },
  { code: "zh", label: "中文", flag: "https://flagcdn.com/w40/cn.png" },
  { code: "ko", label: "한국어", flag: "https://flagcdn.com/w40/kr.png" },
  { code: "ja", label: "日本語", flag: "https://flagcdn.com/w40/jp.png" },
];

const themes = ["black", "synthwave", "winter", "valentine", "aqua", "retro", "cyberpunk"];

const Chevron = ({ open }) => (
  <ChevronDown
    size={14}
    className={`opacity-60 transition-transform ${open ? "rotate-180" : ""}`}
  />
);

const LanguageMenu = ({ compact = false, align = "right" }) => {
  const { lang, changeLang } = useLang();
  const current = languages.find((l) => l.code === lang) || languages[0];

  return (
    <Dropdown
      align={align}
      width="w-44"
      trigger={({ open, toggle }) => (
        <button onClick={toggle} className={triggerCls}>
          <img src={current.flag} alt="" className="w-5 h-4 rounded-sm object-cover" />
          <span className="text-sm">{compact ? current.code.toUpperCase() : current.label}</span>
          <Chevron open={open} />
        </button>
      )}
    >
      {({ close }) =>
        languages.map((l) => (
          <button
            key={l.code}
            onClick={() => {
              changeLang(l.code);
              close();
            }}
            className={`w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-white/10 ${l.code === lang ? "bg-white/10" : ""
              }`}
          >
            <img src={l.flag} alt="" className="w-5 h-4 rounded-sm object-cover" />
            <span className="flex-1">{l.label}</span>
            {l.code === lang && <Check size={14} className="opacity-70" />}
          </button>
        ))
      }
    </Dropdown>
  );
};

const ThemeMenu = ({ theme, setTheme, align = "left" }) => (
  <Dropdown
    align={align}
    width="w-44"
    trigger={({ open, toggle }) => (
      <button onClick={toggle} className={triggerCls}>
        <span className="text-sm">Theme</span>
        <Chevron open={open} />
      </button>
    )}
  >
    {({ close }) =>
      themes.map((name) => (
        <button
          key={name}
          onClick={() => {
            setTheme(name);
            close();
          }}
          className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left capitalize transition hover:bg-white/10 ${name === theme ? "bg-white/10" : ""
            }`}
        >
          {name}
          {name === theme && <Check size={14} className="opacity-70" />}
        </button>
      ))
    }
  </Dropdown>
);

const Navbar = ({ active, setActive }) => {
  const { lang } = useLang();
  const t = translations[lang] || translations.en;
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("theme") || "black";
    } catch {
      return "black";
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch {
      /* private mode */
    }
  }, [theme]);

  const items = [
    { id: "home", icon: <Home size={20} />, label: t.home },
    { id: "about", icon: <User size={20} />, label: t.about },
    { id: "projects", icon: <Folder size={20} />, label: t.projects?.title || "Projects" },
    { id: "contact", icon: <Mail size={20} />, label: t.contact },
  ];

  return (
    <>
      {/* 🖥 DESKTOP */}
      <div className="hidden md:grid grid-cols-[1fr_auto_1fr] items-center fixed top-0 w-full px-8 py-4 backdrop-blur bg-base-200/80 z-50">
        <div className="flex justify-start">
          <ThemeMenu theme={theme} setTheme={setTheme} align="left" />
        </div>

        <div className="flex justify-center gap-10">
          {items.map((item) => (
            <motion.button
              key={item.id}
              onClick={() => setActive(item.id)}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`flex items-center gap-2 cursor-pointer transition ${active === item.id ? "text-purple-400" : "text-gray-400 hover:text-cyan-400"
                }`}
            >
              {item.icon} {item.label}
            </motion.button>
          ))}
        </div>

        <div className="flex items-center justify-end gap-3">
          <LanguageMenu align="right" />
          <AccountMenu />
        </div>
      </div>

      {/* 📱 MOBILE HEADER */}
      <div className="md:hidden fixed top-0 inset-x-0 flex items-center justify-between gap-2 px-3 py-2.5 backdrop-blur bg-base-100/80 z-50 shadow-md">
        <LanguageMenu compact align="left" />
        <ThemeMenu theme={theme} setTheme={setTheme} align="right" />
        <AccountMenu showLabel={false} />
      </div>

      {/* MOBILE BOTTOM NAV */}
      <div className="md:hidden fixed bottom-3 inset-x-3 z-50 pb-[env(safe-area-inset-bottom)]">
        <div className="relative flex items-center rounded-full p-1.5
          bg-base-100/60 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.35)]"
          onTouchStart={(e) => {
            e.currentTarget.dataset.startX = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            const startX = Number(e.currentTarget.dataset.startX);
            const endX = e.changedTouches[0].clientX;
            const diff = endX - startX;

            if (Math.abs(diff) < 35) return;

            const currentIndex = items.findIndex(
              (item) => item.id === active
            );

            if (diff < 0 && currentIndex < items.length - 1) {
              setActive(items[currentIndex + 1].id);
            }

            if (diff > 0 && currentIndex > 0) {
              setActive(items[currentIndex - 1].id);
            }
          }}
        >
          {items.map((item) => {
            const isActive = active === item.id;

            return (
              <motion.button
                key={item.id}
                onClick={() => setActive(item.id)}
                whileTap={{ scale: 0.9 }}
                className="relative flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 px-1 py-2 rounded-full"
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-active-pill"
                    transition={{
                      type: "spring",
                      stiffness: 350,
                      damping: 28,
                    }}
                    className="absolute inset-0 rounded-full bg-indigo-500/20"
                  />
                )}

                <span
                  className={`relative z-10 transition-colors duration-200 ${isActive ? "text-indigo-300" : "text-gray-200"
                    }`}
                >
                  {item.icon}
                </span>

                <span
                  className={`relative z-10 max-w-full truncate text-[10px]
            font-semibold leading-tight ${isActive ? "text-indigo-300" : "text-gray-200"
                    }`}
                >
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default Navbar;