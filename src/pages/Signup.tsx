import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trophy, Eye, EyeOff, Check, Heart } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

const plans = [
  { id: "monthly" as const, label: "Monthly", price: "₹9.99", period: "/month", amount: 9.99 },
  { id: "yearly" as const, label: "Yearly", price: "₹99", period: "/year", badge: "Save 17%", amount: 99 },
];

const Signup = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("monthly");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"account" | "charity">("account");
  const [charities, setCharities] = useState<Tables<"charities">[]>([]);
  const [selectedCharity, setSelectedCharity] = useState<string | null>(null);
  const [charityPercentage, setCharityPercentage] = useState(10);
  const { signUp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    supabase.from("charities").select("*").eq("is_active", true).order("total_raised", { ascending: false })
      .then(({ data }) => { if (data) setCharities(data); });
  }, []);

  const handleAccountSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email || !password) {
      toast.error("Please fill in all fields");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setStep("charity");
  };

  const handleFinalSubmit = async () => {
    if (!selectedCharity) {
      toast.error("Please select a charity to support");
      return;
    }
    setLoading(true);
    const { error } = await signUp(email, password, { first_name: firstName, last_name: lastName });
    if (error) {
      toast.error(error.message);
      setLoading(false);
      return;
    }

    // After signup, the user profile is auto-created by the trigger.
    // We need to wait for the session to be set, then create the subscription.
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      const plan = plans.find(p => p.id === selectedPlan)!;
      const periodEnd = new Date();
      if (selectedPlan === "monthly") periodEnd.setMonth(periodEnd.getMonth() + 1);
      else periodEnd.setFullYear(periodEnd.getFullYear() + 1);

      await supabase.from("subscriptions").insert({
        user_id: session.user.id,
        plan: selectedPlan,
        charity_id: selectedCharity,
        charity_percentage: charityPercentage,
        price_amount: plan.amount,
        current_period_end: periodEnd.toISOString(),
      });
    }

    toast.success("Account created! Check your email to verify.");
    navigate("/dashboard");
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 gradient-hero items-center justify-center p-12">
        <div className="max-w-md">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
              <Trophy className="w-5 h-5 text-accent-foreground" />
            </div>
            <span className="font-heading font-bold text-2xl text-primary-foreground">BirdiePrize</span>
          </div>
          <h2 className="font-heading text-3xl font-bold text-primary-foreground mb-4">
            Join the game that gives back.
          </h2>
          <ul className="space-y-3 text-primary-foreground/70">
            {["Monthly prize draws with rollover jackpots", "Track & improve your Stableford scores", "Support charities with every subscription", "Verified winners with transparent draws"].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <Check className="w-4 h-4 text-accent mt-0.5 shrink-0" />
                <span className="text-sm">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center">
              <Trophy className="w-4 h-4 text-accent-foreground" />
            </div>
            <span className="font-heading font-bold text-lg text-foreground">BirdiePrize</span>
          </div>

          {step === "account" ? (
            <>
              <h1 className="font-heading text-2xl font-bold text-foreground mb-2">Create your account</h1>
              <p className="text-muted-foreground mb-6">Start playing, winning, and giving back.</p>

              <div className="grid grid-cols-2 gap-3 mb-6">
                {plans.map((plan) => (
                  <button
                    key={plan.id}
                    onClick={() => setSelectedPlan(plan.id)}
                    className={`relative p-4 rounded-xl border-2 text-left transition-all ${
                      selectedPlan === plan.id ? "border-accent bg-accent/5" : "border-border hover:border-accent/30"
                    }`}
                  >
                    {plan.badge && (
                      <span className="absolute -top-2.5 right-3 px-2 py-0.5 text-xs font-semibold gradient-accent text-accent-foreground rounded-full">
                        {plan.badge}
                      </span>
                    )}
                    <p className="font-heading font-semibold text-foreground text-sm">{plan.label}</p>
                    <p className="text-foreground font-bold text-lg">{plan.price}<span className="text-muted-foreground text-xs font-normal">{plan.period}</span></p>
                  </button>
                ))}
              </div>

              <form className="space-y-4" onSubmit={handleAccountSubmit}>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" placeholder="John" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" placeholder="Smith" value={lastName} onChange={(e) => setLastName(e.target.value)} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input id="password" type={showPassword ? "text" : "password"} placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <Button type="submit" variant="outline" className="w-full" size="lg">
                  Choose Your Charity →
                </Button>
              </form>
            </>
          ) : (
            <>
              <button onClick={() => setStep("account")} className="text-sm text-muted-foreground hover:text-foreground mb-4 inline-block">← Back</button>
              <h1 className="font-heading text-2xl font-bold text-foreground mb-2">Choose your charity</h1>
              <p className="text-muted-foreground mb-4">At least 10% of your subscription goes to your chosen charity.</p>

              <div className="mb-4">
                <Label>Donation percentage: <span className="text-accent font-semibold">{charityPercentage}%</span></Label>
                <input
                  type="range"
                  min={10}
                  max={50}
                  value={charityPercentage}
                  onChange={(e) => setCharityPercentage(Number(e.target.value))}
                  className="w-full mt-2 accent-[hsl(38,92%,50%)]"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>10%</span><span>50%</span>
                </div>
              </div>

              <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                {charities.map((charity) => (
                  <button
                    key={charity.id}
                    onClick={() => setSelectedCharity(charity.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 text-left transition-all ${
                      selectedCharity === charity.id ? "border-accent bg-accent/5" : "border-border hover:border-accent/30"
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                      <Heart className="w-4 h-4 text-accent" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-heading font-semibold text-foreground text-sm truncate">{charity.name}</p>
                      <p className="text-muted-foreground text-xs truncate">{charity.category} · ₹{charity.total_raised.toLocaleString()} raised</p>
                    </div>
                    {selectedCharity === charity.id && (
                      <Check className="w-5 h-5 text-accent shrink-0" />
                    )}
                  </button>
                ))}
              </div>

              <Button onClick={handleFinalSubmit} variant="outline" className="w-full mt-4" size="lg" disabled={loading || !selectedCharity}>
                {loading ? "Creating account..." : "Create Account"}
              </Button>
            </>
          )}

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-accent font-medium hover:underline">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
