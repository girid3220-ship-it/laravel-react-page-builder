<?php

namespace Database\Seeders;

use App\Models\PageConfig;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::create([
            'name' => 'Deepak Giri',
            'email' => 'admin@pagecraft.dev',
            'password' => Hash::make('password123'),
        ]);

        PageConfig::create([
            'slug' => 'home',
            'seo_title' => 'Wentocart — Enterprise Laravel & React E-Commerce Engine',
            'seo_description' => 'Configure banners, section ordering, and SEO tags dynamically through Laravel JSON Config API.',
            'seo_keywords' => 'laravel cms, react storefront, prestashop connector, ecommerce',
            'hero_badge' => 'SUMMER RELEASE 2026',
            'hero_title' => 'Launch High-Converting Storefronts in Seconds',
            'hero_subtitle' => 'Dynamically adjust banners, promo strips, block sequence, and SEO metadata without redeploying frontend code.',
            'hero_cta_text' => 'Explore Modules',
            'hero_cta_url' => 'https://wentocart.com',
            'hero_accent' => '#10b981',
            'sections' => [
                [
                    'id' => 'hero',
                    'type' => 'hero',
                    'label' => 'Hero Banner',
                    'visible' => true,
                ],
                [
                    'id' => 'promo',
                    'type' => 'promo',
                    'label' => 'Promo Banner Strip',
                    'visible' => true,
                    'heading' => 'Flat 25% Off PrestaShop + Odoo Integration Bundle',
                    'subtext' => 'Valid through this Friday on annual developer licenses.',
                    'code' => 'WENTO25',
                ],
                [
                    'id' => 'features',
                    'type' => 'features',
                    'label' => 'Feature Highlights',
                    'visible' => true,
                    'items' => [
                        ['title' => 'JSON Schema Driven', 'desc' => 'Every section reads cleanly from Laravel JSON config APIs.'],
                        ['title' => 'Zero-Downtime Edits', 'desc' => 'Reorder blocks or toggle seasonal promos immediately.'],
                        ['title' => 'Dynamic SEO Tags', 'desc' => 'Publish meta titles, descriptions, and OG fields in one click.'],
                    ],
                ],
                [
                    'id' => 'testimonials',
                    'type' => 'testimonials',
                    'label' => 'Customer Reviews',
                    'visible' => true,
                    'items' => [
                        ['author' => 'Aarav Mehta', 'role' => 'VP Commerce', 'quote' => 'Our marketing team updates launch banners in 30 seconds now.'],
                        ['author' => 'Sofia Lind', 'role' => 'Store Owner', 'quote' => 'Cleanest Laravel + React headless storefront builder we tried.'],
                    ],
                ],
            ],
        ]);
    }
}
