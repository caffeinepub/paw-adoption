import { Toaster } from "@/components/ui/sonner";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import AdminDashboard from "./pages/AdminDashboard";
import AdminLogin from "./pages/AdminLogin";
import Landing from "./pages/Landing";
import Register from "./pages/Register";
import UserDashboard from "./pages/UserDashboard";
import UserLogin from "./pages/UserLogin";

export type StoredUser = { name: string; email: string; role: string };

export function getStoredUser(): StoredUser | null {
  try {
    const raw = localStorage.getItem("pawUser");
    if (!raw) return null;
    return JSON.parse(raw) as StoredUser;
  } catch {
    return null;
  }
}

export function setStoredUser(user: StoredUser) {
  localStorage.setItem("pawUser", JSON.stringify(user));
}

export function clearStoredUser() {
  localStorage.removeItem("pawUser");
}

const rootRoute = createRootRoute();

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Landing,
});

const userLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login/user",
  component: UserLogin,
});

const adminLoginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login/admin",
  component: AdminLogin,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/register",
  component: Register,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  beforeLoad: () => {
    const user = getStoredUser();
    if (!user || user.role !== "user") {
      throw redirect({ to: "/login/user" });
    }
  },
  component: UserDashboard,
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  beforeLoad: () => {
    const user = getStoredUser();
    if (!user || user.role !== "admin") {
      throw redirect({ to: "/login/admin" });
    }
  },
  component: AdminDashboard,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  userLoginRoute,
  adminLoginRoute,
  registerRoute,
  dashboardRoute,
  adminRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster richColors position="top-right" />
    </>
  );
}
