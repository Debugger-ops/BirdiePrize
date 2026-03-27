import { Target, Ticket, Heart, Shield } from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Track Your Scores",
    description: "Enter your last 5 Stableford scores and watch your handicap progress over time.",
  },
  {
    icon: Ticket,
    title: "Monthly Prize Draws",
    description: "Pick 3, 4, or 5 numbers for a chance to win. Jackpots roll over when unclaimed.",
  },
  {
    icon: Heart,
    title: "Support Charities",
    description: "Choose a charity to support with a minimum 10% of your subscription. Make every round count.",
  },
  {
    icon: Shield,
    title: "Verified & Secure",
    description: "JWT authentication, HTTPS encryption, and transparent winner verification with proof uploads.",
  },
];

const FeaturesSection = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container">
        <div className="text-center max-w-xl mx-auto mb-14">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            Everything in One Place
          </h2>
          <p className="text-muted-foreground text-lg">
            A complete platform for competitive golfers who want more from their game.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="group p-6 rounded-xl bg-card shadow-card hover:shadow-elevated transition-all duration-300 border border-border hover:border-accent/30 animate-fade-in"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div className="w-12 h-12 rounded-xl gradient-accent flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <feature.icon className="w-6 h-6 text-accent-foreground" />
              </div>
              <h3 className="font-heading font-semibold text-foreground text-lg mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
