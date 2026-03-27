const steps = [
  { step: "01", title: "Subscribe", description: "Choose a monthly (₹9.99) or yearly (₹99) plan and create your account." },
  { step: "02", title: "Enter Scores", description: "Log your last 5 verified Stableford scores to build your profile." },
  { step: "03", title: "Pick a Charity", description: "Select from our curated charity partners. At least 10% goes directly to them." },
  { step: "04", title: "Enter the Draw", description: "Pick your numbers each month for a chance to win. Jackpots roll over!" },
];

const HowItWorksSection = () => {
  return (
    <section className="py-20 bg-muted/50">
      <div className="container">
        <div className="text-center max-w-xl mx-auto mb-14">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-4">
            How It Works
          </h2>
          <p className="text-muted-foreground text-lg">
            Four simple steps to start winning and giving back.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((item, i) => (
            <div key={item.step} className="relative animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
              <span className="font-heading text-6xl font-bold text-accent/15 absolute -top-4 -left-2">
                {item.step}
              </span>
              <div className="relative pt-8 pl-2">
                <h3 className="font-heading font-semibold text-foreground text-lg mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
              </div>
              {i < steps.length - 1 && (
                <div className="hidden lg:block absolute top-12 -right-4 w-8 border-t-2 border-dashed border-accent/30" />
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
