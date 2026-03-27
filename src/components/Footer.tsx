import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground/70">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center">
                <Trophy className="w-4 h-4 text-accent-foreground" />
              </div>
              <span className="font-heading font-bold text-lg text-primary-foreground">
                BirdiePrize
              </span>
            </Link>
            <p className="text-sm leading-relaxed">
              Play. Win. Give Back. The subscription golf platform where every round counts.
            </p>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-primary-foreground mb-4 text-sm">Platform</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/how-it-works" className="hover:text-accent transition-colors">How It Works</Link></li>
              <li><Link to="/draws" className="hover:text-accent transition-colors">Monthly Draws</Link></li>
              <li><Link to="/charities" className="hover:text-accent transition-colors">Charities</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-primary-foreground mb-4 text-sm">Account</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-accent transition-colors">Log In</Link></li>
              <li><Link to="/signup" className="hover:text-accent transition-colors">Sign Up</Link></li>
              <li><Link to="/dashboard" className="hover:text-accent transition-colors">Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-heading font-semibold text-primary-foreground mb-4 text-sm">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/" className="hover:text-accent transition-colors">Terms of Service</Link></li>
              <li><Link to="/" className="hover:text-accent transition-colors">Privacy Policy</Link></li>
              <li><Link to="/" className="hover:text-accent transition-colors">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-10 pt-6 text-center text-xs">
          © {new Date().getFullYear()} BirdiePrize. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
