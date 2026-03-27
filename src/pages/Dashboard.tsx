import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Trophy, Target, Heart, Ticket, TrendingUp, LogOut,
  BarChart3, Hash, Users, Clock, Activity, ChevronRight,
  Star, Flame
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Tables } from "@/integrations/supabase/types";

// ─── Nav ────────────────────────────────────────────────────────────────────

type NavPage = "overview" | "my-numbers" | "leaderboard" | "charity" | "history";

const NAV_ITEMS: { icon: any; label: string; page: NavPage }[] = [
  { icon: BarChart3, label: "Overview",    page: "overview"     },
  { icon: Hash,      label: "My Numbers",  page: "my-numbers"   },
  { icon: Users,     label: "Leaderboard", page: "leaderboard"  },
  { icon: Heart,     label: "Charity",     page: "charity"      },
  { icon: Clock,     label: "History",     page: "history"      },
];

const DashboardNav = ({
  onSignOut,
  activePage,
  setActivePage,
}: {
  onSignOut: () => void;
  activePage: NavPage;
  setActivePage: (p: NavPage) => void;
}) => (
  <aside className="fixed left-0 top-0 bottom-0 w-64 bg-primary p-6 hidden lg:flex flex-col">
    <Link to="/" className="flex items-center gap-2 mb-10">
      <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center">
        <Trophy className="w-4 h-4 text-accent-foreground" />
      </div>
      <span className="font-heading font-bold text-lg text-primary-foreground">BirdiePrize</span>
    </Link>
    <nav className="flex-1 space-y-1">
      {NAV_ITEMS.map((item) => (
        <button
          key={item.page}
          onClick={() => setActivePage(item.page)}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
            activePage === item.page
              ? "bg-accent/15 text-accent"
              : "text-primary-foreground/60 hover:text-primary-foreground hover:bg-primary-foreground/5"
          }`}
        >
          <item.icon className="w-4 h-4" />{item.label}
        </button>
      ))}
    </nav>
    <button
      onClick={onSignOut}
      className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-primary-foreground/50 hover:text-primary-foreground transition-colors"
    >
      <LogOut className="w-4 h-4" />Log Out
    </button>
  </aside>
);

// ─── Shared cards ────────────────────────────────────────────────────────────

const StatCard = ({ icon: Icon, label, value, sub }: { icon: any; label: string; value: string; sub?: string }) => (
  <div className="p-5 rounded-xl bg-card shadow-card border border-border">
    <div className="flex items-center gap-3 mb-3">
      <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
        <Icon className="w-4 h-4 text-accent" />
      </div>
      <span className="text-muted-foreground text-sm">{label}</span>
    </div>
    <p className="font-heading font-bold text-2xl text-foreground">{value}</p>
    {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
  </div>
);

// ─── Countdown ───────────────────────────────────────────────────────────────

const useCountdown = (targetDate: Date) => {
  const calc = () => {
    const diff = targetDate.getTime() - Date.now();
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    return {
      days:    Math.floor(diff / 86400000),
      hours:   Math.floor((diff % 86400000) / 3600000),
      minutes: Math.floor((diff % 3600000)  / 60000),
      seconds: Math.floor((diff % 60000)    / 1000),
    };
  };
  const [time, setTime] = useState(calc);
  useEffect(() => { const id = setInterval(() => setTime(calc()), 1000); return () => clearInterval(id); });
  return time;
};

const CountdownUnit = ({ value, label }: { value: number; label: string }) => (
  <div className="flex flex-col items-center">
    <div className="w-14 h-14 rounded-xl gradient-hero flex items-center justify-center mb-1">
      <span className="font-heading font-bold text-2xl text-accent">{String(value).padStart(2, "0")}</span>
    </div>
    <span className="text-xs text-muted-foreground uppercase tracking-wide">{label}</span>
  </div>
);

const DrawCountdown = () => {
  const nextDraw = new Date();
  nextDraw.setDate(nextDraw.getDate() + ((0 - nextDraw.getDay() + 7) % 7 || 7)); // next Sunday
  nextDraw.setHours(20, 0, 0, 0);
  const { days, hours, minutes, seconds } = useCountdown(nextDraw);
  return (
    <div className="p-6 rounded-xl bg-card shadow-card border border-border">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-heading font-semibold text-foreground text-lg">Next Draw</h2>
        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">Every Sunday 8 PM</span>
      </div>
      <div className="flex gap-3 justify-center my-4">
        <CountdownUnit value={days}    label="Days"    />
        <CountdownUnit value={hours}   label="Hours"   />
        <CountdownUnit value={minutes} label="Mins"    />
        <CountdownUnit value={seconds} label="Secs"    />
      </div>
      <div className="gradient-hero rounded-xl p-4 mt-4 text-center">
        <p className="text-primary-foreground/60 text-xs mb-1">Current Jackpot</p>
        <p className="font-heading font-bold text-3xl text-accent">₹5,250</p>
        <p className="text-primary-foreground/50 text-xs mt-1">Rolled over 2 months</p>
      </div>
    </div>
  );
};

// ─── Activity feed ───────────────────────────────────────────────────────────

type FeedItem = { id: string; icon: any; iconColor: string; title: string; sub: string; time: string };

const MOCK_FEED: FeedItem[] = [
  { id: "1", icon: TrendingUp, iconColor: "text-green-500",  title: "New score added",          sub: "36 Stableford points",       time: "2h ago"  },
  { id: "2", icon: Ticket,     iconColor: "text-accent",     title: "Draw entry confirmed",     sub: "Numbers: 4 · 12 · 23 · 31 · 7", time: "1d ago"  },
  { id: "3", icon: Heart,      iconColor: "text-rose-500",   title: "Charity donation processed", sub: "₹2.40 → Cancer Research UK", time: "3d ago"  },
  { id: "4", icon: Star,       iconColor: "text-yellow-500", title: "Best score achieved",      sub: "42 pts — personal best!",    time: "5d ago"  },
  { id: "5", icon: Flame,      iconColor: "text-orange-500", title: "3-week playing streak",    sub: "Keep it up!",                time: "1w ago"  },
];

const ActivityFeed = () => (
  <div className="p-6 rounded-xl bg-card shadow-card border border-border">
    <div className="flex items-center justify-between mb-4">
      <h2 className="font-heading font-semibold text-foreground text-lg">Recent Activity</h2>
      <Activity className="w-4 h-4 text-muted-foreground" />
    </div>
    <ul className="space-y-3">
      {MOCK_FEED.map((item) => (
        <li key={item.id} className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0 mt-0.5">
            <item.icon className={`w-4 h-4 ${item.iconColor}`} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground">{item.title}</p>
            <p className="text-xs text-muted-foreground truncate">{item.sub}</p>
          </div>
          <span className="text-xs text-muted-foreground shrink-0">{item.time}</span>
        </li>
      ))}
    </ul>
  </div>
);

// ─── Leaderboard ─────────────────────────────────────────────────────────────

const MOCK_LEADERS = [
  { rank: 1,  name: "Jamie T.",    avg: 41, entries: 12, badge: "🏆" },
  { rank: 2,  name: "Sarah M.",    avg: 39, entries: 10, badge: "🥈" },
  { rank: 3,  name: "Chris W.",    avg: 37, entries: 11, badge: "🥉" },
  { rank: 4,  name: "You",         avg: 36, entries: 8,  badge: null  },
  { rank: 5,  name: "Dave P.",     avg: 34, entries: 9,  badge: null  },
  { rank: 6,  name: "Emily R.",    avg: 33, entries: 7,  badge: null  },
  { rank: 7,  name: "Tom H.",      avg: 31, entries: 6,  badge: null  },
];

const LeaderboardPage = () => (
  <div className="p-6 rounded-xl bg-card shadow-card border border-border">
    <div className="flex items-center justify-between mb-6">
      <h2 className="font-heading font-semibold text-foreground text-lg">Monthly Leaderboard</h2>
      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">March 2025</span>
    </div>
    <div className="space-y-2">
      {MOCK_LEADERS.map((p) => (
        <div
          key={p.rank}
          className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${
            p.name === "You" ? "bg-accent/10 border border-accent/20" : "bg-muted/50 hover:bg-muted"
          }`}
        >
          <span className="w-6 text-center text-sm font-bold text-muted-foreground">{p.badge ?? p.rank}</span>
          <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
            {p.name[0]}
          </div>
          <div className="flex-1">
            <p className={`text-sm font-medium ${p.name === "You" ? "text-accent" : "text-foreground"}`}>{p.name}</p>
            <p className="text-xs text-muted-foreground">{p.entries} entries</p>
          </div>
          <div className="text-right">
            <p className="font-heading font-bold text-foreground">{p.avg}</p>
            <p className="text-xs text-muted-foreground">avg pts</p>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ─── Charity page ─────────────────────────────────────────────────────────────

const CharityPage = ({ charityName, donated }: { charityName: string; donated: string }) => {
  const goal = 500;
  const raised = parseFloat(donated) + 247.80; // mock total across all users
  const pct = Math.min((raised / goal) * 100, 100).toFixed(1);

  const milestones = [
    { amount: 50,  label: "Planted 10 trees 🌳",        reached: raised >= 50  },
    { amount: 150, label: "Funded a blood test 🩸",      reached: raised >= 150 },
    { amount: 300, label: "Sponsored a research hour 🔬", reached: raised >= 300 },
    { amount: 500, label: "Community goal reached 🎉",    reached: raised >= 500 },
  ];

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl bg-card shadow-card border border-border">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center">
            <Heart className="w-6 h-6 text-rose-500" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-foreground text-lg">{charityName}</h2>
            <p className="text-sm text-muted-foreground">Your chosen charity</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-3 rounded-lg bg-muted">
            <p className="font-heading font-bold text-xl text-foreground">₹{donated}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Your total</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted">
            <p className="font-heading font-bold text-xl text-foreground">₹{raised.toFixed(2)}</p>
            <p className="text-xs text-muted-foreground mt-0.5">Community total</p>
          </div>
          <div className="text-center p-3 rounded-lg bg-muted">
            <p className="font-heading font-bold text-xl text-foreground">142</p>
            <p className="text-xs text-muted-foreground mt-0.5">Contributors</p>
          </div>
        </div>

        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Community goal</span>
          <span className="font-medium text-foreground">₹{raised.toFixed(2)} / ₹{goal}</span>
        </div>
        <div className="w-full h-3 rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-500 to-accent transition-all duration-700"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground mt-1 text-right">{pct}% of monthly goal</p>
      </div>

      <div className="p-6 rounded-xl bg-card shadow-card border border-border">
        <h3 className="font-heading font-semibold text-foreground mb-4">Impact Milestones</h3>
        <div className="space-y-3">
          {milestones.map((m) => (
            <div key={m.amount} className={`flex items-center gap-3 p-3 rounded-lg ${m.reached ? "bg-green-500/10 border border-green-500/20" : "bg-muted"}`}>
              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${m.reached ? "bg-green-500 text-white" : "bg-border text-muted-foreground"}`}>
                {m.reached ? "✓" : "·"}
              </div>
              <span className={`flex-1 text-sm ${m.reached ? "text-foreground font-medium" : "text-muted-foreground"}`}>{m.label}</span>
              <span className="text-xs text-muted-foreground">₹{m.amount}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── History page ─────────────────────────────────────────────────────────────

const MOCK_HISTORY = [
  { id: "h1", date: "23 Mar 2025", score: 36, numbers: [4, 12, 23, 31, 7],  result: "No match",    prize: null   },
  { id: "h2", date: "16 Mar 2025", score: 42, numbers: [3, 9,  17, 28, 5],  result: "3 matched",   prize: "₹250" },
  { id: "h3", date: "9 Mar 2025",  score: 34, numbers: [11, 14, 22, 30, 6], result: "No match",    prize: null   },
  { id: "h4", date: "2 Mar 2025",  score: 38, numbers: [2, 8,  19, 25, 10], result: "No match",    prize: null   },
  { id: "h5", date: "23 Feb 2025", score: 40, numbers: [6, 13, 20, 29, 4],  result: "No match",    prize: null   },
];

const HistoryPage = () => (
  <div className="p-6 rounded-xl bg-card shadow-card border border-border">
    <div className="flex items-center justify-between mb-6">
      <h2 className="font-heading font-semibold text-foreground text-lg">Draw History</h2>
      <Clock className="w-4 h-4 text-muted-foreground" />
    </div>
    <div className="space-y-3">
      {MOCK_HISTORY.map((entry) => (
        <div key={entry.id} className="p-4 rounded-lg bg-muted/50 border border-border">
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="text-sm font-medium text-foreground">{entry.date}</p>
              <p className="text-xs text-muted-foreground">Score: {entry.score} pts</p>
            </div>
            {entry.prize ? (
              <span className="text-xs font-semibold text-green-600 bg-green-500/10 px-2 py-1 rounded-full">{entry.prize}</span>
            ) : (
              <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded-full">{entry.result}</span>
            )}
          </div>
          <div className="flex gap-1.5 mt-2">
            {entry.numbers.map((n) => (
              <span key={n} className="w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{n}</span>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ─── My Numbers page ─────────────────────────────────────────────────────────

const MyNumbersPage = ({ onNavigate }: { onNavigate: () => void }) => {
  const myNumbers = [4, 12, 23, 31, 7];
  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl bg-card shadow-card border border-border">
        <h2 className="font-heading font-semibold text-foreground text-lg mb-2">Your Lucky Numbers</h2>
        <p className="text-sm text-muted-foreground mb-6">These numbers are entered into every weekly draw while your subscription is active.</p>
        <div className="flex gap-3 justify-center my-6">
          {myNumbers.map((n) => (
            <div key={n} className="w-14 h-14 rounded-full gradient-hero flex items-center justify-center shadow-lg">
              <span className="font-heading font-bold text-xl text-accent">{n}</span>
            </div>
          ))}
        </div>
        <Button variant="outline" className="w-full" onClick={onNavigate}>
          Change Numbers <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
      <div className="p-6 rounded-xl bg-card shadow-card border border-border">
        <h3 className="font-heading font-semibold text-foreground mb-4">Number Stats</h3>
        <div className="grid grid-cols-5 gap-2">
          {myNumbers.map((n) => (
            <div key={n} className="text-center p-3 rounded-lg bg-muted">
              <p className="font-heading font-bold text-lg text-foreground">{n}</p>
              <p className="text-xs text-muted-foreground mt-1">{Math.floor(Math.random() * 8) + 1}× drawn</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Overview page (original content + new sections) ─────────────────────────

const OverviewPage = ({
  profile, scores, subscription, newScore, setNewScore, submitting, addScore, navigate,
}: any) => {
  const scoreValues = scores.map((s: any) => s.stableford_points);
  const avg    = scoreValues.length ? (scoreValues.reduce((a: number, b: number) => a + b, 0) / scoreValues.length).toFixed(1) : "—";
  const best   = scoreValues.length ? Math.max(...scoreValues).toString() : "—";
  const charityName = (subscription as any)?.charities?.name || "Not selected";
  const donated = subscription ? (subscription.price_amount * subscription.charity_percentage / 100).toFixed(2) : "0.00";

  return (
    <>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Target}    label="Avg Score" value={avg}    sub="Last 5 rounds" />
        <StatCard icon={TrendingUp} label="Best Score" value={best}  sub="Stableford points" />
        <StatCard icon={Ticket}    label="Plan"      value={subscription?.plan === "yearly" ? "Yearly" : subscription?.plan === "monthly" ? "Monthly" : "None"} sub={subscription ? "Active" : "No subscription"} />
        <StatCard icon={Heart}     label="Donated"   value={`₹${donated}`} sub={charityName} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Scores card */}
        <div className="p-6 rounded-xl bg-card shadow-card border border-border">
          <h2 className="font-heading font-semibold text-foreground text-lg mb-4">Stableford Scores</h2>
          {scores.length > 0 ? (
            <div className="flex gap-3 mb-4">
              {scores.map((s: any, i: number) => (
                <div key={s.id} className="flex-1 text-center p-3 rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground mb-1">R{i + 1}</p>
                  <p className="font-heading font-bold text-foreground text-lg">{s.stableford_points}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm mb-4">No scores yet. Add your first round!</p>
          )}
          <div className="flex gap-2">
            <Input type="number" placeholder="Enter score (0–50)" value={newScore} onChange={(e: any) => setNewScore(e.target.value)} min={0} max={50} className="flex-1" />
            <Button onClick={addScore} variant="outline" disabled={submitting}>{submitting ? "..." : "Add"}</Button>
          </div>
        </div>

        {/* Draw countdown */}
        <DrawCountdown />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ActivityFeed />
        <LeaderboardPage />
      </div>
    </>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────

const Dashboard = () => {
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activePage, setActivePage] = useState<NavPage>("overview");
  const [profile, setProfile] = useState<Tables<"profiles"> | null>(null);
  const [scores, setScores] = useState<Tables<"scores">[]>([]);
  const [subscription, setSubscription] = useState<(Tables<"subscriptions"> & { charities?: Tables<"charities"> | null }) | null>(null);
  const [newScore, setNewScore] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate("/login"); return; }
    const fetchData = async () => {
      const [profileRes, scoresRes, subRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("user_id", user.id).single(),
        supabase.from("scores").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
        supabase.from("subscriptions").select("*, charities(*)").eq("user_id", user.id).eq("status", "active").maybeSingle(),
      ]);
      if (profileRes.data) setProfile(profileRes.data);
      if (scoresRes.data) setScores(scoresRes.data);
      if (subRes.data) setSubscription(subRes.data as any);
    };
    fetchData();
  }, [user, authLoading, navigate]);

  const handleSignOut = async () => { await signOut(); navigate("/"); };

  const addScore = async () => {
    const val = parseInt(newScore);
    if (isNaN(val) || val < 0 || val > 50 || !user) return;
    setSubmitting(true);
    const { data, error } = await supabase.from("scores").insert({ user_id: user.id, stableford_points: val }).select().single();
    if (error) { toast.error("Failed to add score"); }
    else { setScores(prev => [data, ...prev].slice(0, 5)); toast.success("Score added!"); }
    setNewScore("");
    setSubmitting(false);
  };

  if (authLoading) return <div className="min-h-screen flex items-center justify-center bg-background"><p className="text-muted-foreground">Loading...</p></div>;

  const charityName = (subscription as any)?.charities?.name || "Not selected";
  const donated     = subscription ? (subscription.price_amount * subscription.charity_percentage / 100).toFixed(2) : "0.00";

  const PAGE_TITLES: Record<NavPage, string> = {
    "overview":    profile?.first_name ? `Welcome, ${profile.first_name} 👋` : "Welcome 👋",
    "my-numbers":  "My Numbers 🎱",
    "leaderboard": "Leaderboard 🏆",
    "charity":     "Charity Impact ❤️",
    "history":     "Draw History 📋",
  };
  const PAGE_SUBS: Record<NavPage, string> = {
    "overview":    "Here's your latest activity and upcoming draws.",
    "my-numbers":  "Your lucky numbers for every weekly draw.",
    "leaderboard": "See how you rank against other players this month.",
    "charity":     "Track the impact your subscription is making.",
    "history":     "All your past draws and results in one place.",
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav onSignOut={handleSignOut} activePage={activePage} setActivePage={setActivePage} />

      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-40 bg-primary p-4 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg gradient-accent flex items-center justify-center">
            <Trophy className="w-3.5 h-3.5 text-accent-foreground" />
          </div>
          <span className="font-heading font-bold text-primary-foreground">BirdiePrize</span>
        </Link>
        <button onClick={handleSignOut} className="text-primary-foreground/60 hover:text-primary-foreground">
          <LogOut className="w-5 h-5" />
        </button>
      </div>

      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-primary border-t border-primary-foreground/10 flex">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.page}
            onClick={() => setActivePage(item.page)}
            className={`flex-1 flex flex-col items-center py-3 gap-1 text-xs transition-colors ${
              activePage === item.page ? "text-accent" : "text-primary-foreground/50"
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label.split(" ")[0]}</span>
          </button>
        ))}
      </nav>

      <main className="lg:ml-64 p-6 lg:p-10 pb-24 lg:pb-10">
        <div className="max-w-5xl">
          <div className="mb-8">
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">{PAGE_TITLES[activePage]}</h1>
            <p className="text-muted-foreground mt-1">{PAGE_SUBS[activePage]}</p>
          </div>

          {activePage === "overview" && (
            <OverviewPage
              profile={profile} scores={scores} subscription={subscription}
              newScore={newScore} setNewScore={setNewScore}
              submitting={submitting} addScore={addScore} navigate={navigate}
            />
          )}
          {activePage === "my-numbers"  && <MyNumbersPage onNavigate={() => navigate("/draw")} />}
          {activePage === "leaderboard" && <LeaderboardPage />}
          {activePage === "charity"     && <CharityPage charityName={charityName} donated={donated} />}
          {activePage === "history"     && <HistoryPage />}
        </div>
      </main>
    </div>
  );
};

export default Dashboard;