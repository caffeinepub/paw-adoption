import { useNavigate } from "@tanstack/react-router";
import { Heart, PawPrint, Star } from "lucide-react";
import { motion } from "motion/react";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen paw-bg flex flex-col">
      {/* Header */}
      <header className="bg-surface border-b border-border sticky top-0 z-10 shadow-xs">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PawPrint className="w-7 h-7 text-primary" />
            <span className="text-xl font-bold text-foreground">
              Pawsitive Connections
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <span className="text-foreground border-b-2 border-primary pb-0.5">
              Home
            </span>
            <span className="hover:text-foreground transition-colors cursor-default">
              Adopt
            </span>
            <span className="hover:text-foreground transition-colors cursor-default">
              Stories
            </span>
            <span className="hover:text-foreground transition-colors cursor-default">
              About Us
            </span>
            <span className="hover:text-foreground transition-colors cursor-default">
              Resources
            </span>
          </nav>
          <button
            type="button"
            onClick={() => navigate({ to: "/login/user" })}
            className="bg-primary text-primary-foreground px-5 py-2 rounded-full text-sm font-semibold hover:opacity-90 transition-opacity"
            data-ocid="landing.find_pet_button"
          >
            Find a Pet
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="relative h-[500px] md:h-[580px]">
          <img
            src="/assets/generated/hero-pet-adoption.dim_1200x600.jpg"
            alt="Woman hugging a dog"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-foreground/70 via-foreground/40 to-transparent" />
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-6xl mx-auto px-6 w-full">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7 }}
                className="max-w-lg"
              >
                <h1 className="text-4xl md:text-5xl font-bold text-white leading-tight mb-4">
                  Find Your Perfect{" "}
                  <span className="text-accent">Furry Friend</span>
                </h1>
                <p className="text-white/85 text-lg mb-8">
                  Give a loving pet a forever home. Browse our available animals
                  and start your adoption journey today.
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => navigate({ to: "/login/user" })}
                    className="bg-accent text-accent-foreground px-8 py-3 rounded-full text-base font-semibold hover:opacity-90 transition-opacity shadow-hero"
                    data-ocid="landing.user_login_button"
                  >
                    Start Adopting
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate({ to: "/register" })}
                    className="bg-white/20 backdrop-blur text-white border border-white/50 px-8 py-3 rounded-full text-base font-semibold hover:bg-white/30 transition-colors"
                    data-ocid="landing.register_button"
                  >
                    Create Account
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-12 bg-background rounded-t-[2rem]" />
      </section>

      {/* Login Choice Section */}
      <section className="flex-1 flex items-center justify-center py-16 px-6">
        <div className="max-w-2xl w-full">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl font-bold text-foreground mb-3">
              Welcome Back
            </h2>
            <p className="text-muted-foreground">
              Choose how you'd like to sign in
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-card rounded-2xl shadow-card border border-border p-8 flex flex-col items-center gap-4 hover:shadow-hero transition-shadow cursor-pointer"
              onClick={() => navigate({ to: "/login/user" })}
              data-ocid="landing.user_login_card"
            >
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Heart className="w-8 h-8 text-primary" />
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-foreground mb-1">
                  User Login
                </h3>
                <p className="text-sm text-muted-foreground">
                  Browse pets and request adoption
                </p>
              </div>
              <button
                type="button"
                className="w-full bg-primary text-primary-foreground py-2.5 rounded-full font-semibold hover:opacity-90 transition-opacity"
                data-ocid="landing.user_login_link"
              >
                Sign In as User
              </button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="bg-card rounded-2xl shadow-card border border-border p-8 flex flex-col items-center gap-4 hover:shadow-hero transition-shadow cursor-pointer"
              onClick={() => navigate({ to: "/login/admin" })}
              data-ocid="landing.admin_login_card"
            >
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
                <Star className="w-8 h-8 text-accent" />
              </div>
              <div className="text-center">
                <h3 className="text-xl font-bold text-foreground mb-1">
                  Admin Login
                </h3>
                <p className="text-sm text-muted-foreground">
                  Manage pets and adoption requests
                </p>
              </div>
              <button
                type="button"
                className="w-full bg-accent text-accent-foreground py-2.5 rounded-full font-semibold hover:opacity-90 transition-opacity"
                data-ocid="landing.admin_login_link"
              >
                Sign In as Admin
              </button>
            </motion.div>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-center mt-6 text-sm text-muted-foreground"
          >
            New user?{" "}
            <button
              type="button"
              onClick={() => navigate({ to: "/register" })}
              className="text-primary font-medium hover:underline"
              data-ocid="landing.register_link"
            >
              Create an account
            </button>
          </motion.p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-surface border-t border-border py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <PawPrint className="w-5 h-5 text-primary" />
            <span className="font-semibold text-foreground">
              Pawsitive Connections
            </span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-primary"
            >
              caffeine.ai
            </a>
          </p>
          <button
            type="button"
            onClick={() => navigate({ to: "/login/admin" })}
            className="text-xs text-muted-foreground hover:text-primary transition-colors"
            data-ocid="landing.admin_footer_link"
          >
            Admin Login
          </button>
        </div>
      </footer>
    </div>
  );
}
