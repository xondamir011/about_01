import { useState, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./components/Navbar";

import Home from "./pages/Home";
import About from "./pages/About";
import Projects from "./pages/Projects";
import Contact from "./pages/Contact";
import { LanguageProvider } from "./context/LanguageContext";

const navItems = ["home", "about", "projects", "contact"];

const App = () => {
  const [active, setActive] = useState("home");

  const touchStart = useRef({ x: 0, y: 0 });
  const direction = useRef(0);

  const currentIndex = navItems.indexOf(active);

  const changePage = (newIndex) => {
    if (newIndex < 0 || newIndex >= navItems.length) return;

    direction.current = newIndex > currentIndex ? 1 : -1;
    setActive(navItems[newIndex]);
  };

  const handleTouchStart = (e) => {
    const touch = e.touches[0];

    touchStart.current = {
      x: touch.clientX,
      y: touch.clientY,
    };
  };

  const handleTouchEnd = (e) => {
    const touch = e.changedTouches[0];

    const diffX = touch.clientX - touchStart.current.x;
    const diffY = touch.clientY - touchStart.current.y;

    // Vertikal scrollga xalaqit bermaydi
    if (
      Math.abs(diffX) < 65 ||
      Math.abs(diffX) < Math.abs(diffY) * 1.3
    ) {
      return;
    }

    if (diffX < 0) {
      changePage(currentIndex + 1);
    } else {
      changePage(currentIndex - 1);
    }
  };

  const renderPage = () => {
    switch (active) {
      case "home":
        return <Home />;
      case "about":
        return <About />;
      case "projects":
        return <Projects />;
      case "contact":
        return <Contact />;
      default:
        return <Home />;
    }
  };

  const variants = {
    enter: (direction) => ({
      x: direction > 0 ? "100%" : "-100%",
      opacity: 0.7,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction) => ({
      x: direction > 0 ? "-100%" : "100%",
      opacity: 0.7,
    }),
  };

  return (
    <LanguageProvider>
      <div
        className="min-h-screen overflow-x-hidden bg-[size:40px_40px] 
        bg-[linear-gradient(#222_1px,transparent_1px),linear-gradient(90deg,#222_1px,transparent_1px)]"
      >
        <Navbar
          active={active}
          setActive={(id) => {
            const index = navItems.indexOf(id);
            changePage(index);
          }}
        />

        <div
          className="relative min-h-screen overflow-x-hidden"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <AnimatePresence
            initial={false}
            custom={direction.current}
            mode="sync"
          >
            <motion.div
              key={active}
              custom={direction.current}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{
                x: {
                  type: "spring",
                  stiffness: 280,
                  damping: 30,
                },
                opacity: {
                  duration: 0.2,
                },
              }}
              className="absolute inset-x-0 top-0 min-h-screen pt-20 pb-24"
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </LanguageProvider>
  );
};

export default App;