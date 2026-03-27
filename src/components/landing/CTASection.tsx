import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";

const CTASection = () => {
  return (
    <section className="py-20 gradient-hero">
      <div className="container text-center">
        <h2 className="font-heading text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
          Ready to Tee Off?
        </h2>
        <p className="text-primary-foreground/70 text-lg max-w-md mx-auto mb-8">
          Join thousands of golfers playing for prizes and giving back to causes they care about.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/signup">
            <Button variant="outline" size="lg" className="gap-2 text-base">
              Subscribe Now — From ₹9.99/mo <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
