<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PageBuilderTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_storefront_reads_json_and_admin_updates_order_and_seo(): void
    {
        $this->seed();

        $initial = $this->getJson('/api/storefront')->assertOk();
        $sections = $initial->json('page.sections');
        $this->assertEquals('hero', $sections[0]['id']);

        // Unauthenticated update rejected
        $this->putJson('/api/admin/storefront', ['seo_title' => 'Hack'])->assertStatus(401);

        $login = $this->postJson('/api/auth/login', [
            'email' => 'admin@pagecraft.dev',
            'password' => 'password123',
        ])->assertOk();
        $headers = ['Authorization' => 'Bearer ' . $login->json('token')];

        $reordered = array_reverse($sections);
        $this->putJson('/api/admin/storefront', [
            'seo_title' => 'Updated Launch SEO Title',
            'seo_description' => 'Updated dynamic storefront SEO description.',
            'hero_badge' => 'FLASH SALE',
            'hero_title' => 'Updated Dynamic Headline',
            'hero_subtitle' => 'Published from Laravel JSON CMS API.',
            'hero_cta_text' => 'Shop Now',
            'hero_accent' => '#06b6d4',
            'sections' => $reordered,
        ], $headers)
            ->assertOk()
            ->assertJsonPath('page.seo_title', 'Updated Launch SEO Title')
            ->assertJsonPath('page.sections.0.id', 'testimonials');

        $this->getJson('/api/storefront')
            ->assertOk()
            ->assertJsonPath('page.hero_title', 'Updated Dynamic Headline');
    }
}
