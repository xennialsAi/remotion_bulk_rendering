import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import cors from "cors";
import multer from "multer";
import axios from "axios";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import AdmZip from "adm-zip";

const app = express();
const PORT = 3000;

// Configure Multer for file uploads
const upload = multer({ dest: "uploads/" });

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Global Storage Path
const GLOBAL_STORAGE = path.join(process.cwd(), "global_storage");
if (!fs.existsSync(GLOBAL_STORAGE)) {
  fs.mkdirSync(GLOBAL_STORAGE);
}

async function startServer() {
  app.use(cors());
  app.use(express.json());

  // API routes FIRST
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", engine: "Opal-v4", timestamp: new Date().toISOString() });
  });

  // Serve Markdown Documentation
  app.get("/api/docs/:filename", (req, res) => {
    const { filename } = req.params;
    const filePath = path.join(process.cwd(), filename);
    if (fs.existsSync(filePath) && filename.endsWith(".md")) {
      const content = fs.readFileSync(filePath, "utf-8");
      res.send(content);
    } else {
      res.status(404).send("File not found");
    }
  });

  // --- GitHub Sync & Build Module ---

  app.post("/api/engine/sync", async (req, res) => {
    const repoUrl = "https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools/archive/refs/heads/main.zip";
    const zipPath = path.join(GLOBAL_STORAGE, "repo.zip");
    const extractPath = path.join(GLOBAL_STORAGE, "repo_extracted");
    await handleRepoSync(repoUrl, zipPath, extractPath, res);
  });

  app.post("/api/engine/sync-remotion", async (req, res) => {
    const repoUrl = "https://github.com/teefisher2k20/remotion2/archive/refs/heads/main.zip";
    const zipPath = path.join(GLOBAL_STORAGE, "remotion.zip");
    const extractPath = path.join(GLOBAL_STORAGE, "remotion_extracted");
    await handleRepoSync(repoUrl, zipPath, extractPath, res);
  });

  async function handleRepoSync(repoUrl: string, zipPath: string, extractPath: string, res: any) {
    try {
      console.log(`Downloading repository from ${repoUrl}...`);
      const response = await axios({
        method: "get",
        url: repoUrl,
        responseType: "stream",
      });

      const writer = fs.createWriteStream(zipPath);
      response.data.pipe(writer);

      writer.on("finish", () => {
        console.log("Download complete. Extracting...");
        try {
          const zip = new AdmZip(zipPath);
          zip.extractAllTo(extractPath, true);
          
          // "Build" - Indexing the prompts/assets
          const index: any[] = [];
          const scanDir = (dir: string) => {
            const files = fs.readdirSync(dir);
            files.forEach(file => {
              const fullPath = path.join(dir, file);
              if (fs.statSync(fullPath).isDirectory()) {
                scanDir(fullPath);
              } else if (file.endsWith(".md") || file.endsWith(".txt") || file.endsWith(".ts") || file.endsWith(".tsx")) {
                index.push({
                  name: file,
                  path: fullPath.replace(GLOBAL_STORAGE, ""),
                  size: fs.statSync(fullPath).size,
                  type: file.endsWith(".md") ? "prompt" : (file.endsWith(".ts") || file.endsWith(".tsx") ? "code" : "model_config")
                });
              }
            });
          };
          scanDir(extractPath);
          
          // Merge with existing index if any
          const indexPath = path.join(GLOBAL_STORAGE, "index.json");
          let existingIndex = [];
          if (fs.existsSync(indexPath)) {
            existingIndex = JSON.parse(fs.readFileSync(indexPath, "utf-8"));
          }
          const combinedIndex = [...existingIndex, ...index];
          fs.writeFileSync(indexPath, JSON.stringify(combinedIndex, null, 2));

          res.json({ status: "synced", count: index.length, message: "Repository synced and indexed globally." });
        } catch (extractErr: any) {
          res.status(500).json({ error: "Extraction failed", details: extractErr.message });
        }
      });

      writer.on("error", (err) => {
        res.status(500).json({ error: "Failed to save zip file", details: err.message });
      });
    } catch (error: any) {
      res.status(500).json({ error: "Failed to sync repository", details: error.message });
    }
  }

  app.get("/api/engine/index", (req, res) => {
    const indexPath = path.join(GLOBAL_STORAGE, "index.json");
    if (fs.existsSync(indexPath)) {
      const index = JSON.parse(fs.readFileSync(indexPath, "utf-8"));
      res.json(index);
    } else {
      res.json([]);
    }
  });

  // --- Bulk Generation & Automation Module ---

  app.post("/api/bulk/video", async (req, res) => {
    const { count, config } = req.body;
    const jobs = Array.from({ length: count || 5 }).map((_, i) => ({
      jobId: `bulk_video_${Date.now()}_${i}`,
      status: "queued",
      config
    }));
    res.json({ status: "bulk_started", jobs });
  });

  app.post("/api/bulk/image", async (req, res) => {
    const { count, prompt } = req.body;
    const images = Array.from({ length: count || 10 }).map((_, i) => {
      const randomSeed = Math.floor(Math.random() * 1000000);
      return {
        id: `bulk_img_${Date.now()}_${i}`,
        url: `https://picsum.photos/seed/${randomSeed}/800/800`,
        prompt: prompt || "Cyberpunk aesthetic"
      };
    });
    res.json({ status: "bulk_completed", images });
  });

  app.post("/api/automate", async (req, res) => {
    const { schedule, task } = req.body;
    const taskId = `task_${Date.now()}`;
    res.json({ 
      status: "automated", 
      id: taskId,
      message: `Task '${task}' scheduled for ${schedule}`,
      nextRun: new Date(Date.now() + 3600000).toISOString(),
      lastResult: {
        type: "render",
        url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
        timestamp: new Date().toISOString()
      }
    });
  });

  // YouTube Metadata Fetcher
  app.post("/api/process/youtube", async (req, res) => {
    const { url } = req.body;
    try {
      // In a real app, use YouTube Data API. Here we simulate/use Gemini to "extract" info if needed.
      // For now, we'll return mock metadata as a placeholder for the engine logic.
      res.json({
        type: "youtube",
        id: url.split("v=")[1]?.split("&")[0] || "unknown",
        title: "Sample YouTube Video",
        thumbnail: `https://img.youtube.com/vi/${url.split("v=")[1]?.split("&")[0]}/maxresdefault.jpg`,
        status: "processed"
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to process YouTube URL" });
    }
  });

  // GitHub Repository Processor
  app.post("/api/process/github", async (req, res) => {
    const { url } = req.body;
    try {
      // Simulate cloning and scanning
      res.json({
        type: "github",
        repo: url.split("github.com/")[1],
        files: ["src/main.ts", "package.json", "README.md"],
        status: "cloned",
        analysis: "Scanning for dependencies..."
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to process GitHub URL" });
    }
  });

  // --- Code & Dependency Management System ---

  app.post("/api/analyze/code", async (req, res) => {
    const { code, language } = req.body;
    try {
      const response = await genAI.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following ${language} code for syntax errors, logical issues, and missing dependencies.\n\nCode:\n${code}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: "object",
            properties: {
              errors: { type: "number", description: "Number of syntax or logical errors found" },
              suggestions: { type: "array", items: { type: "string" }, description: "List of improvement suggestions" },
              dependencies: { type: "array", items: { type: "string" }, description: "List of required libraries or modules" }
            },
            required: ["errors", "suggestions", "dependencies"]
          }
        }
      });
      
      const analysis = JSON.parse(response.text);
      res.json(analysis);
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ error: "Code analysis failed" });
    }
  });

  // --- Document Processing Module (Placeholder) ---

  app.post("/api/process/document", upload.single("file"), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded" });
    }
    
    try {
      // Simulate text extraction
      res.json({
        filename: req.file.originalname,
        type: req.file.mimetype,
        status: "extracted",
        content: "Simulated text content from " + req.file.originalname
      });
    } catch (error) {
      res.status(500).json({ error: "Document processing failed" });
    }
  });

  // --- Video Rendering Module (Simulation) ---

  app.post("/api/render", async (req, res) => {
    const { assets } = req.body;
    // In a real production app, this would trigger an FFmpeg job.
    // Here we simulate the job creation and return a "jobId".
    res.json({
      jobId: "render_" + Date.now(),
      status: "completed",
      estimatedTime: "0s",
      videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
    });
  });

  // --- Vite Middleware for Development ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Engine running on http://localhost:${PORT}`);
  });
}

startServer();
