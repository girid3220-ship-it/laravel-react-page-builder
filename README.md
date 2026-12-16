# PageCraft — Dynamic Banner & Landing Page CMS (`laravel-react-page-builder`)

Headless **Dynamic Banner & Landing Page CMS** powered by a **Laravel 10 JSON Configuration API** and an **Instant Split-Pane React Storefront Renderer**.

## Key Features
- **Live Hero Banner Customization**: Configure badge, accent color, headline, subtitle, and CTA dynamically.
- **Reorderable Sections Schema**: Reorder landing page blocks (`hero`, `features`, `promo`, `testimonials`) and toggle visibility live.
- **SEO Meta Management**: Manage `seo_title`, `seo_description`, and `seo_keywords` served alongside public JSON config (`GET /api/storefront`).
- **Instant Storefront Preview**: Split-pane studio & full-screen storefront preview mode.

## Installation

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
touch database/database.sqlite
php artisan migrate:fresh --seed
php artisan serve --port=8008
```

```bash
cd ../frontend
npm install
npm run dev
```

Run automated feature tests:
```bash
cd backend
php artisan test
```

## Demo Admin Account
- **Admin:** `admin@pagecraft.dev` / `password123`

## Author
**Deepak Giri** — [GitHub](https://github.com/girid3220-ship-it) | [LinkedIn](https://www.linkedin.com/in/deepak-giri01/)
