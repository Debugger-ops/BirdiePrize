import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Users, Heart, Trophy } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  return (
    <section
      className="relative min-h-[90vh] flex items-center overflow-hidden"
      style={{ backgroundImage: `url(${heroBg})`, backgroundSize: "cover", backgroundPosition: "center" }}
    >
      <div className="absolute inset-0 bg-primary/70" />
      <div className="container relative z-10 py-20">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/15 border border-accent/20 mb-6 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
            <span className="text-accent text-xs font-medium">Next draw: March 31, 2026</span>
          </div>

          <h1 className="font-heading text-4xl md:text-6xl font-bold text-primary-foreground leading-tight mb-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Play. Win.{" "}
            <span className="text-gradient">Give Back.</span>
          </h1>

          <p className="text-primary-foreground/75 text-lg md:text-xl leading-relaxed mb-8 max-w-xl animate-fade-in" style={{ animationDelay: "0.2s" }}>
            Subscribe, track your Stableford scores, enter monthly prize draws, 
            and support charities you care about — all in one platform.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-12 animate-fade-in" style={{ animationDelay: "0.3s" }}>
            <Link to="/signup">
              <Button variant="outline" size="lg" className="gap-2 text-base">
                Start Your Subscription <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/how-it-works">
              <Button variant="outline" size="lg" className="text-base">
                How It Works
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-6 animate-fade-in" style={{ animationDelay: "0.4s" }}>
            {[
              { icon: Users, label: "Active Players", value: "2,400+" },
              { icon: Trophy, label: "Prizes Awarded", value: "₹180K+" },
              { icon: Heart, label: "Donated to Charity", value: "₹42K+" },
            ].map((stat) => (
              <div key={stat.label} className="text-center sm:text-left">
                <stat.icon className="w-5 h-5 text-accent mx-auto sm:mx-0 mb-1" />
                <p className="font-heading font-bold text-xl text-primary-foreground">{stat.value}</p>
                <p className="text-xs text-primary-foreground/50">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
