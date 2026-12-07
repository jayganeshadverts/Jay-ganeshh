import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const fallbackUrl =
    env.VITE_SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || env.SUPABASE_URL || "";
  const fallbackKey =
    env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    env.VITE_SUPABASE_ANON_KEY ||
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    env.SUPABASE_ANON_KEY ||
    "";

  return {
    server: {
      host: "::",
      port: 8080,
    },
    preview: {
      allowedHosts: ["jay-ganesh.onrender.com", ".onrender.com"],
    },
    define: {
      ...(fallbackUrl && !env.VITE_SUPABASE_URL
        ? { "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(fallbackUrl) }
        : {}),
      ...(fallbackKey && !env.VITE_SUPABASE_PUBLISHABLE_KEY
        ? { "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(fallbackKey) }
        : {}),
    },
    plugins: [react()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});