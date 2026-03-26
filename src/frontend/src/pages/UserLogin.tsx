import { useNavigate } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, PawPrint } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { setStoredUser } from "../App";
import { UserRole } from "../backend";
import { createActorWithConfig } from "../config";

export default function UserLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const actor = await createActorWithConfig();
      const user = await actor.login(email, password);
      if (!user) {
        setError("Invalid email or password.");
        return;
      }
      if (user.role !== UserRole.user) {
        setError("This account does not have user access.");
        return;
      }
      setStoredUser({ name: user.name, email: user.email, role: user.role });
      toast.success(`Welcome back, ${user.name}!`);
      navigate({ to: "/dashboard" });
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
          <h1 className="text-2xl font-bold text-foreground">
            Welcome Back 🐾
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Sign in to browse and adopt pets
          </p>
        </div>

        <div className="bg-card rounded-2xl shadow-card border border-border p-8">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="user-email"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Email Address
              </label>
              <input
                id="user-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                data-ocid="user_login.input"
              />
            </div>
            <div>
              <label
                htmlFor="user-password"
                className="block text-sm font-medium text-foreground mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="user-password"
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 pr-11"
                  data-ocid="user_login.password_input"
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
                data-ocid="user_login.error_state"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary text-primary-foreground py-2.5 rounded-full font-semibold hover:opacity-90 transition-opacity disabled:opacity-60 flex items-center justify-center gap-2"
              data-ocid="user_login.submit_button"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>

        <p className="text-center mt-5 text-sm text-muted-foreground">
          Don't have an account?{" "}
          <button
            type="button"
            onClick={() => navigate({ to: "/register" })}
            className="text-primary font-medium hover:underline"
            data-ocid="user_login.register_link"
          >
            Create one
          </button>
        </p>
        <p className="text-center mt-2 text-sm text-muted-foreground">
          <button
            type="button"
            onClick={() => navigate({ to: "/" })}
            className="text-muted-foreground hover:text-foreground"
            data-ocid="user_login.back_link"
          >
            ← Back to Home
          </button>
        </p>
      </div>
    </div>
  );
}
