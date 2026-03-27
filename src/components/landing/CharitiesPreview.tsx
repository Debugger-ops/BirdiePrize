import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Heart, ArrowRight } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

const CharitiesPreview = () => {
  const [charities, setCharities] = useState<Tables<"charities">[]>([]);

  useEffect(() => {
    supabase.from("charities").select("*").eq("is_active", true).order("total_raised", { ascending: false }).limit(6)
      .then(({ data }) => { if (data) setCharities(data); });
  }, []);

  return (
    <section className="py-20 bg-background">
      <div className="container">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-10 gap-4">
          <div>
            <h2 className="font-heading text-3xl md:text-4xl font-bold text-foreground mb-3">
              Charities We Support
            </h2>
            <p className="text-muted-foreground text-lg max-w-lg">
              Every subscriber contributes at least 10% of their subscription to a chosen charity.
            </p>
          </div>
          <Link to="/charities">
            <Button variant="outline" className="gap-2">
              View All <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {charities.map((charity, i) => (
            <div
              key={charity.id}
              className="flex items-center gap-4 p-4 rounded-xl bg-card shadow-card border border-border hover:border-accent/30 transition-all animate-fade-in"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <Heart className="w-5 h-5 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-heading font-semibold text-foreground text-sm truncate">{charity.name}</h4>
                <p className="text-muted-foreground text-xs">{charity.category}</p>
              </div>
              <span className="text-accent font-semibold text-sm shrink-0">₹{charity.total_raised.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CharitiesPreview;
