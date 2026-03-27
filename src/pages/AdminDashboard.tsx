import { Trophy, Users, Ticket, Heart, DollarSign, BarChart3, Settings, LogOut, TrendingUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

const stats = [
  { icon: Users, label: "Total Subscribers", value: "2,418", change: "+124 this month", up: true },
  { icon: DollarSign, label: "Monthly Revenue", value: "₹23,400", change: "+8.3%", up: true },
  { icon: Heart, label: "Charity Donations", value: "₹3,120", change: "This month", up: true },
  { icon: Ticket, label: "Active Draw Entries", value: "1,847", change: "March draw", up: true },
];

const recentActivities = [
  { type: "subscription", text: "Sarah Johnson subscribed (Yearly)", time: "2h ago" },
  { type: "score", text: "Mike Chen submitted score: 41 pts", time: "3h ago" },
  { type: "draw", text: "February draw completed — 3 winners", time: "1d ago" },
  { type: "charity", text: "New charity added: Ocean Conservation UK", time: "2d ago" },
  { type: "winner", text: "James Wilson verified — proof uploaded", time: "3d ago" },
];

const AdminDashboard = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Admin sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-64 bg-primary p-6 hidden lg:flex flex-col">
        <Link to="/" className="flex items-center gap-2 mb-10">
          <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center">
            <Trophy className="w-4 h-4 text-accent-foreground" />
          </div>
          <span className="font-heading font-bold text-lg text-primary-foreground">Admin Panel</span>
        </Link>

        <nav className="flex-1 space-y-1">
          {[
            { icon: BarChart3, label: "Analytics", active: true },
            { icon: Users, label: "Users" },
            { icon: Ticket, label: "Draws" },
            { icon: Heart, label: "Charities" },
            { icon: DollarSign, label: "Revenue" },
            { icon: AlertCircle, label: "Winners" },
            { icon: Settings, label: "Settings" },
          ].map((item) => (
            <button
              key={item.label}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                item.active
                  ? "bg-accent/15 text-accent"
                  : "text-primary-foreground/60 hover:text-primary-foreground hover:bg-primary-foreground/5"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <button className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-primary-foreground/50 hover:text-primary-foreground transition-colors">
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
      </aside>

      <main className="lg:ml-64 p-6 lg:p-10">
        <div className="max-w-6xl">
          <div className="mb-8">
            <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-1">Platform overview and management.</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {stats.map((stat) => (
              <div key={stat.label} className="p-5 rounded-xl bg-card shadow-card border border-border">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center">
                    <stat.icon className="w-4 h-4 text-accent" />
                  </div>
                </div>
                <p className="font-heading font-bold text-2xl text-foreground">{stat.value}</p>
                <div className="flex items-center gap-1 mt-1">
                  {stat.up && <TrendingUp className="w-3 h-3 text-success" />}
                  <p className="text-xs text-muted-foreground">{stat.change}</p>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent activity */}
            <div className="p-6 rounded-xl bg-card shadow-card border border-border">
              <h2 className="font-heading font-semibold text-foreground text-lg mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {recentActivities.map((activity, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted">
                    <div className="w-2 h-2 rounded-full bg-accent mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground">{activity.text}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div className="p-6 rounded-xl bg-card shadow-card border border-border">
              <h2 className="font-heading font-semibold text-foreground text-lg mb-4">Quick Actions</h2>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Run Draw Simulation", icon: Ticket },
                  { label: "Add Charity", icon: Heart },
                  { label: "Verify Winner", icon: AlertCircle },
                  { label: "Export Reports", icon: BarChart3 },
                ].map((action) => (
                  <Button
                    key={action.label}
                    variant="outline"
                    className="h-auto py-4 flex-col gap-2"
                  >
                    <action.icon className="w-5 h-5" />
                    <span className="text-xs">{action.label}</span>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
