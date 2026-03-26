import { useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, PawPrint, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { setStoredUser } from "../App";
import { UserRole } from "../backend";
import { createActorWithConfig } from "../config";
import { useActor } from "../hooks/useActor";
import { useSeed } from "../hooks/useQueries";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { actor } = useActor();
  const seed = useSeed();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (actor) {
      seed.mutate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actor, seed.mutate]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const actorInst = await createActorWithConfig();
      const user = await actorInst.login(email, password);
      if (!user) {
        setError("Invalid credentials.");
        return;
      }
      if (user.role !== UserRole.admin) {
        setError("This account does not have admin access.");
        return;
      }
      setStoredUser({ name: user.name, email: user.email, role: user.role });
      toast.success(`Welcome, Admin ${user.name}!`);
      navigate({ to: "/admin" });
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen paw-bg flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="inline-flex items-center gap-2 mb-6"
          >
            <PawPrint className="w-7 h-7 text-primary" />
            <span className="text-xl font-bold text-foreground">
              Pawsitive Connections
            </span>
          </button>
          <div className="inline-flex items-center gap-2 bg-accent/10 text-accent px-4 py-1.5 rounded-full text-sm font-medium mb-3">
            <ShieldCheck className="w-4 h-4" />
            Admin Portal
          </div>
          <h1 className="text-2xl font-bold text-foreground">Admin Sign In</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage pets and adoption requests
          </p>
        </div>

        <div className="bg-card rounded-2xl shadow-card border border-border p-8">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@example.com"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                data-ocid="admin_login.input"
              />
            </div>
            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 pr-11"
                  data-ocid="admin_login.password_input"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPass ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <p
                className="text-destructive text-sm bg-destructive/5 rounded-lg px-3 py-2"
                data-ocid="admin_login.error_state"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-accent text-accent-foreground py-2.5 rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
              data-ocid="admin_login.submit_button"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Signing in..." : "Sign In as Admin"}
            </button>
          </form>
        </div>

        <p className="text-center mt-5 text-sm">
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="text-muted-foreground hover:text-foreground"
            data-ocid="admin_login.back_link"
          >
            ← Back to Home
          </button>
        </p>
      </div>
    </div>
  );
}
