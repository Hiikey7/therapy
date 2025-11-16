import { MongoClient } from "mongodb";

export interface User {
  id: string;
  email: string;
  name: string;
  role: "client" | "therapist" | "admin";
  whatsApp?: string; // WhatsApp number
  specialty?: string; // For therapists
  createdAt?: string; // Add createdAt to the User interface
}

export interface Session {
  user: User;
  token: string;
}

class AuthManager {
  private storageKey = "therapy-platform-auth";

  // Since we're using API routes for auth, initializeDefaults is no longer needed in the frontend.
  initializeDefaults() {
    // No-op for now, as database takes care of initial users
  }

  async register(
    username: string,
    email: string,
    password: string,
    whatsApp?: string
  ): Promise<{ success: boolean; message: string; user?: User }> {
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, email, password, whatsApp }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || "Failed to register",
        };
      }

      const user: User = data.user;
      const token = `dummy-token-${Date.now()}`; // Generate a dummy token
      const session: Session = { user, token };
      localStorage.setItem(this.storageKey, JSON.stringify(session));
      return { success: true, message: data.message, user };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "An error occurred during registration",
      };
    }
  }

  async login(
    email: string,
    password: string
  ): Promise<{ success: boolean; user?: User; message: string }> {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        return { success: false, message: data.message || "Failed to login" };
      }

      const user: User = data.user;
      // In a real application, you would receive a token from the API
      // For now, we'll create a dummy one.
      const token = `dummy-token-${Date.now()}`;
      const session: Session = { user, token };
      localStorage.setItem(this.storageKey, JSON.stringify(session));

      return { success: true, user, message: data.message };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "An error occurred during login",
      };
    }
  }

  logout() {
    localStorage.removeItem(this.storageKey);
  }

  getCurrentSession(): Session | null {
    if (typeof window === "undefined") return null; // Ensure this runs in the browser
    try {
      const session = localStorage.getItem(this.storageKey);
      return session ? JSON.parse(session) : null;
    } catch {
      return null;
    }
  }

  getCurrentUser(): User | null {
    const session = this.getCurrentSession();
    return session?.user || null;
  }

  isAuthenticated(): boolean {
    return this.getCurrentSession() !== null;
  }
}

export const authManager = new AuthManager();
