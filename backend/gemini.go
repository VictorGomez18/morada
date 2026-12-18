package main

import (
	"bytes"
	"context"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
)

var ErrNoKey = errors.New("GEMINI_API_KEY no configurada")

type BlockedError struct{ Reason string }

func (e BlockedError) Error() string { return "Gemini bloqueó la solicitud: " + e.Reason }

type Gemini struct {
	Key, Model string
	HTTP       *http.Client
}

type Part struct {
	Text string
	Data []byte
	Mime string
}

type Result struct {
	Image []byte
	Mime  string
	Text  string
}

func (g *Gemini) Generate(ctx context.Context, parts []Part) (*Result, error) {
	if g.Key == "" {
		return nil, ErrNoKey
	}
	jp := make([]any, 0, len(parts))
	for _, p := range parts {
		if p.Text != "" {
			jp = append(jp, map[string]any{"text": p.Text})
		} else {
			jp = append(jp, map[string]any{"inline_data": map[string]any{
				"mime_type": p.Mime, "data": base64.StdEncoding.EncodeToString(p.Data)}})
		}
	}
	body, _ := json.Marshal(map[string]any{
		"contents":         []any{map[string]any{"parts": jp}},
		"generationConfig": map[string]any{"responseModalities": []string{"TEXT", "IMAGE"}},
	})
	url := "https://generativelanguage.googleapis.com/v1beta/models/" + g.Model + ":generateContent"
	req, _ := http.NewRequestWithContext(ctx, "POST", url, bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("x-goog-api-key", g.Key)
	resp, err := g.HTTP.Do(req)
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	raw, _ := io.ReadAll(resp.Body)

	var out struct {
		Candidates []struct {
			Content struct {
				Parts []struct {
					Text       string `json:"text"`
					InlineData *struct {
						MimeType string `json:"mimeType"`
						Data     string `json:"data"`
					} `json:"inlineData"`
				} `json:"parts"`
			} `json:"content"`
			FinishReason string `json:"finishReason"`
		} `json:"candidates"`
		PromptFeedback struct {
			BlockReason string `json:"blockReason"`
		} `json:"promptFeedback"`
		Error *struct {
			Message string `json:"message"`
		} `json:"error"`
	}
	if err := json.Unmarshal(raw, &out); err != nil {
		return nil, fmt.Errorf("respuesta no válida de Gemini (HTTP %d)", resp.StatusCode)
	}
	if out.Error != nil {
		return nil, fmt.Errorf("gemini: %s", out.Error.Message)
	}
	if out.PromptFeedback.BlockReason != "" {
		return nil, BlockedError{out.PromptFeedback.BlockReason}
	}
	res := &Result{}
	for _, c := range out.Candidates {
		for _, p := range c.Content.Parts {
			if p.Text != "" {
				res.Text += p.Text
			}
			if p.InlineData != nil && res.Image == nil {
				b, err := base64.StdEncoding.DecodeString(p.InlineData.Data)
				if err == nil {
					res.Image, res.Mime = b, p.InlineData.MimeType
				}
			}
		}
		if res.Image == nil && c.FinishReason != "" && c.FinishReason != "STOP" {
			return nil, BlockedError{c.FinishReason}
		}
	}
	if res.Image == nil {
		return nil, errors.New("el modelo no devolvió ninguna imagen")
	}
	return res, nil
}
