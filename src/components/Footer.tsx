import { Link } from "@tanstack/react-router";
import { Mail, Instagram } from "lucide-react";
import logo from "@/assets/dove-logo.svg";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-secondary/30">
      <div className="max-w-6xl mx-auto px-6 py-16 text-center">
        <img src={logo} alt="Mourning Dove Design logo" className="h-12 w-12 mx-auto mb-4 opacity-55" />
        <h2 className="font-heading text-3xl italic text-foreground mb-4">Mourning Dove Design</h2>
        <p className="font-body text-sm text-muted-foreground tracking-wide uppercase mb-6">
          Bespoke Floral Studio
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-sm text-muted-foreground mb-8">
          <a href="mailto:mourningdovecj@gmail.com" className="flex items-center gap-2 hover:text-foreground transition-colors">
            <Mail size={16} />
            mourningdovecj@gmail.com
          </a>
          <span className="hidden sm:inline">·</span>
          <a
            href="https://instagram.com/mourningdovedesign"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-foreground transition-colors"
          >
            <Instagram size={16} />
            @mourningdovedesign
          </a>
        </div>
        <div className="flex items-center justify-center gap-6 text-xs text-muted-foreground tracking-wide uppercase">
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <Link to="/about" className="hover:text-foreground transition-colors">About</Link>
          <Link to="/contact" className="hover:text-foreground transition-colors">Contact</Link>
        </div>
        <p className="mt-8 text-xs text-muted-foreground/60">
          © {new Date().getFullYear()} Mourning Dove Design. All rights reserved.
        </p>
      </div>
    </footer>
  );
}