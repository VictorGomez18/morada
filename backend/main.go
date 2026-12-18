package main

import (
	"bufio"
	_ "embed"
	"flag"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
)

//go:embed seed.json
var seedJSON []byte

type Config struct {
	Port, GeminiKey, GeminiModel string
	SupaURL, SupaKey, SupaService string
	ProductsDir, Origin           string
}

func env(k, d string) string {
	if v := os.Getenv(k); v != "" {
		return v
	}
	return d
}

func loadDotEnv(path string) {
	f, err := os.Open(path)
	if err != nil {
		return
	}
	defer f.Close()
	s := bufio.NewScanner(f)
	for s.Scan() {
		l := strings.TrimSpace(s.Text())
		if l == "" || strings.HasPrefix(l, "#") {
			continue
		}
		k, v, ok := strings.Cut(l, "=")
		if !ok {
			continue
		}
		k, v = strings.TrimSpace(k), strings.Trim(strings.TrimSpace(v), `"'`)
		if os.Getenv(k) == "" {
			os.Setenv(k, v)
		}
	}
}

func cors(origin string) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("Access-Control-Allow-Origin", origin)
		c.Header("Access-Control-Allow-Methods", "GET,POST,OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Content-Type")
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(204)
			return
		}
		c.Next()
	}
}

func main() {
	loadDotEnv(".env")
	cfg := Config{
		Port:        env("PORT", "8080"),
		GeminiKey:   os.Getenv("GEMINI_API_KEY"),
		GeminiModel: env("GEMINI_MODEL", "gemini-2.5-flash-image"),
		SupaURL:     strings.TrimRight(os.Getenv("SUPABASE_URL"), "/"),
		SupaKey:     os.Getenv("SUPABASE_KEY"),
		SupaService: os.Getenv("SUPABASE_SERVICE_KEY"),
		ProductsDir: env("PRODUCTS_DIR", "../frontend/public"),
		Origin:      env("ALLOWED_ORIGIN", "http://localhost:5173"),
	}
	genImgs := flag.Bool("genimages", false, "genera las fotos de catálogo con Gemini")
	push := flag.Bool("pushseed", false, "sube seed.json a Supabase")
	flag.Parse()

	cat := NewCatalog(cfg)
	g := &Gemini{Key: cfg.GeminiKey, Model: cfg.GeminiModel, HTTP: &http.Client{Timeout: 120 * time.Second}}

	switch {
	case *genImgs:
		genImages(g, cfg)
		return
	case *push:
		pushSeed(cfg)
		return
	}

	r := gin.Default()
	r.MaxMultipartMemory = 12 << 20
	r.Use(cors(cfg.Origin))
	api := r.Group("/api")
	api.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"ok": true, "gemini": cfg.GeminiKey != "", "supabase": cfg.SupaURL != ""})
	})
	api.GET("/products", func(c *gin.Context) { c.JSON(200, cat.List(c.Request.Context())) })
	api.POST("/visualize", visualizeHandler(cfg, cat, g))
	log.Printf("Morada API en :%s (modelo %s)", cfg.Port, cfg.GeminiModel)
	log.Fatal(r.Run(":" + cfg.Port))
}
