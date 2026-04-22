import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import logo from "@/assets/dove-logo.svg";

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-sm border-b border-border/50">
      <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 font-heading text-2xl tracking-wide text-foreground">
          <img src={logo} alt="Mourning Dove Design logo" className="h-5 w-5 opacity-60" />
          Mourning Dove Design
        </Link>
        <nav className="hidden md:flex items-center gap-8">
          <NavLinks />
        </nav>
        <button
          className="md:hidden text-foreground"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      {open && (
        <nav className="md:hidden border-t border-border/50 bg-background px-6 py-6 flex flex-col gap-4">
          <NavLinks onClick={() => setOpen(false)} />
        </nav>
      )}
    </header>
  );
}

function NavLinks({ onClick }: { onClick?: () => void }) {
  const linkClass =
    "font-body text-sm tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors";
  return (
    <>
      <Link to="/" className={linkClass} activeProps={{ className: "!text-foreground" }} onClick={onClick}>
        Home
      </Link>
      <Link to="/about" className={linkClass} activeProps={{ className: "!text-foreground" }} onClick={onClick}>
        About
      </Link>
      <Link to="/contact" className={linkClass} activeProps={{ className: "!text-foreground" }} onClick={onClick}>
        Contact
      </Link>
    </>
  );
}