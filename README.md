# TinyLink - URL Shortener

A simple URL shortener service built with Node.js, Express, and PostgreSQL.

## Features
- Shorten long URLs
- Custom short codes
- Click statistics
- Search and filter links
- Responsive design

## Live Demo
**URL:** https://tinylink-9wjx.onrender.com/

## API Endpoints
- `POST /api/links` - Create short link
- `GET /api/links` - List all links  
- `GET /api/links/:code` - Get link stats
- `DELETE /api/links/:code` - Delete link
- `GET /:code` - Redirect to original URL
- `GET /healthz` - Health check

## Tech Stack
- Backend: Node.js + Express
- Database: PostgreSQL (Neon)
- Frontend: Vanilla JavaScript + CSS
- Hosting: Render
