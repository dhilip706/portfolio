import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

function chatApiDevPlugin(): Plugin {
  return {
    name: "chat-api-dev",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const isChat = req.url?.startsWith("/api/chat");
        const isWin = req.url?.startsWith("/api/notify-win");
        if (!isChat && !isWin) {
          next();
          return;
        }

        if (req.method !== "POST") {
          res.statusCode = 405;
          res.setHeader("Content-Type", "application/json");
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        let body = "";
        req.on("data", (chunk) => {
          body += chunk;
        });

        req.on("end", async () => {
          try {
            const env = loadEnv(server.config.mode, server.config.root, "");
            const payload = JSON.parse(body);

            if (isWin) {
              const { wonAt, moves } = payload;
              const message = [
                "A visitor won against DHILIPAN M on the portfolio chess page!",
                "",
                `Time: ${wonAt || new Date().toISOString()}`,
                moves ? `Moves: ${moves}` : "",
              ]
                .filter(Boolean)
                .join("\n");

              const response = await fetch(
                `https://formsubmit.co/ajax/dhilipanmurugesan705@gmail.com`,
                {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                  },
                  body: JSON.stringify({
                    _subject: "Portfolio Chess Win",
                    name: "Portfolio Visitor",
                    message,
                  }),
                }
              );
              const data = await response.json();
              res.statusCode = response.ok ? 200 : 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify(response.ok ? { ok: true } : data));
              return;
            }

            const apiKey = env.GROQ_API_KEY;
            if (!apiKey) {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(
                JSON.stringify({
                  error:
                    "Missing GROQ_API_KEY. Add it to your .env file and restart the dev server.",
                })
              );
              return;
            }

            const { messages } = payload;
            const response = await fetch(
              "https://api.groq.com/openai/v1/chat/completions",
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${apiKey}`,
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  messages,
                  model: "llama-3.3-70b-versatile",
                  temperature: 0.7,
                  max_tokens: 1024,
                }),
              }
            );

            const data = await response.json();
            res.statusCode = response.ok ? 200 : response.status;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(data));
          } catch (error) {
            res.statusCode = 500;
            res.setHeader("Content-Type", "application/json");
            res.end(
              JSON.stringify({
                error: "Chat request failed",
                details: error instanceof Error ? error.message : String(error),
              })
            );
          }
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), chatApiDevPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'three': ['three', 'three-stdlib'],
          'react-three': ['@react-three/fiber', '@react-three/drei'],
          'gsap': ['gsap'],
          'vendor': ['react', 'react-dom', 'react-router-dom']
        }
      }
    },
    chunkSizeWarningLimit: 1000,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true
      }
    }
  },
  optimizeDeps: {
    include: ['three', 'gsap', 'lenis']
  }
});
