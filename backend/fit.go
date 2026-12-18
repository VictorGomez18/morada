package main

import "fmt"

const Disclaimer = "Visualización ilustrativa generada por IA. No es una comprobación dimensional garantizada: " +
	"la comprobación solo compara las medidas que indicaste con las del producto y no incluye puertas, enchufes ni circulación."

type Space struct{ W, D, H float64 } // cm libres: ancho de pared, fondo, altura

type Fit struct {
	Verdict    string   `json:"verdict"` // fits | tight | too_large | unknown
	Messages   []string `json:"messages"`
	Guaranteed bool     `json:"guaranteed"`
}

func checkFit(p Product, s Space) Fit {
	f := Fit{Verdict: "unknown"}
	if s.W <= 0 && s.D <= 0 && s.H <= 0 {
		f.Messages = []string{"No indicaste medidas: la imagen es solo una referencia estética y no demuestra que el mueble quepa."}
		return f
	}
	f.Verdict = "fits"
	check := func(label string, need, avail float64) {
		if avail <= 0 {
			return
		}
		d := avail - need
		switch {
		case d < 0:
			f.Verdict = "too_large"
			f.Messages = append(f.Messages, fmt.Sprintf("%s: el mueble mide %.0f cm y solo dispones de %.0f cm (faltan %.0f cm).", label, need, avail, -d))
		case d < 10:
			if f.Verdict != "too_large" {
				f.Verdict = "tight"
			}
			f.Messages = append(f.Messages, fmt.Sprintf("%s: queda un margen de solo %.0f cm.", label, d))
		default:
			f.Messages = append(f.Messages, fmt.Sprintf("%s: sobran %.0f cm.", label, d))
		}
	}
	check("Ancho", p.WidthCM, s.W)
	check("Fondo", p.DepthCM, s.D)
	check("Alto", p.HeightCM, s.H)
	return f
}
