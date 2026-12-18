package main

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"sync"
	"time"
)

type Product struct {
	Slug        string  `json:"slug"`
	Name        string  `json:"name"`
	Category    string  `json:"category"`
	Price       float64 `json:"price"`
	Description string  `json:"description"`
	WidthCM     float64 `json:"width_cm"`
	DepthCM     float64 `json:"depth_cm"`
	HeightCM    float64 `json:"height_cm"`
	Material    string  `json:"material"`
	Color       string  `json:"color"`
	ImageURL    string  `json:"image_url"`
	ImagePrompt string  `json:"image_prompt,omitempty"`
	Featured    bool    `json:"featured"`
}

type Catalog struct {
	cfg   Config
	mu    sync.Mutex
	cache []Product
	at    time.Time
	hc    *http.Client
}

func NewCatalog(cfg Config) *Catalog {
	return &Catalog{cfg: cfg, hc: &http.Client{Timeout: 15 * time.Second}}
}

func seedProducts() []Product {
	var ps []Product
	if err := json.Unmarshal(seedJSON, &ps); err != nil {
		log.Fatal("seed.json inválido: ", err)
	}
	return ps
}

func (c *Catalog) List(ctx context.Context) []Product {
	c.mu.Lock()
	defer c.mu.Unlock()
	if c.cache != nil && time.Since(c.at) < time.Minute {
		return c.cache
	}
	ps, err := c.fromSupabase(ctx)
	if err != nil {
		log.Println("supabase (uso seed.json):", err)
	}
	if len(ps) == 0 {
		ps = seedProducts()
	}
	c.cache, c.at = ps, time.Now()
	return ps
}

func (c *Catalog) Get(ctx context.Context, slug string) (Product, bool) {
	for _, p := range c.List(ctx) {
		if p.Slug == slug {
			return p, true
		}
	}
	return Product{}, false
}

func (c *Catalog) fromSupabase(ctx context.Context) ([]Product, error) {
	if c.cfg.SupaURL == "" {
		return nil, nil
	}
	req, _ := http.NewRequestWithContext(ctx, "GET", c.cfg.SupaURL+"/rest/v1/products?select=*&order=featured.desc,name.asc", nil)
	req.Header.Set("apikey", c.cfg.SupaKey)
	req.Header.Set("Authorization", "Bearer "+c.cfg.SupaKey)
	resp, err := c.hc.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode != 200 {
		return nil, fmt.Errorf("status %d", resp.StatusCode)
	}
	var ps []Product
	return ps, json.NewDecoder(resp.Body).Decode(&ps)
}

func pushSeed(cfg Config) {
	if cfg.SupaURL == "" || cfg.SupaService == "" {
		log.Fatal("define SUPABASE_URL y SUPABASE_SERVICE_KEY")
	}
	req, _ := http.NewRequest("POST", cfg.SupaURL+"/rest/v1/products?on_conflict=slug", bytes.NewReader(seedJSON))
	req.Header.Set("apikey", cfg.SupaService)
	req.Header.Set("Authorization", "Bearer "+cfg.SupaService)
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Prefer", "resolution=merge-duplicates")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		log.Fatal(err)
	}
	defer resp.Body.Close()
	log.Println("Supabase respondió:", resp.Status)
}

// genImages crea las fotos de catálogo de demostración con Gemini (una sola vez).
func genImages(g *Gemini, cfg Config) {
	dir := filepath.Join(cfg.ProductsDir, "products")
	os.MkdirAll(dir, 0o755)
	for _, p := range seedProducts() {
		out := filepath.Join(dir, p.Slug+".png")
		if _, err := os.Stat(out); err == nil {
			continue
		}
		prompt := "Professional studio product photograph of " + p.ImagePrompt +
			". Single piece of furniture, three-quarter view, seamless soft grey-white background, soft natural shadow on the floor, editorial catalog style, sharp, no text, no watermark, no people."
		ctx, cancel := context.WithTimeout(context.Background(), 2*time.Minute)
		res, err := g.Generate(ctx, []Part{{Text: prompt}})
		cancel()
		if err != nil {
			log.Printf("%s: %v", p.Slug, err)
			continue
		}
		os.WriteFile(out, res.Image, 0o644)
		log.Println("ok", out)
	}
}
