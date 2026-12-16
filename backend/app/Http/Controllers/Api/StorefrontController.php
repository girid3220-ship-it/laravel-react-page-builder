<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PageConfig;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class StorefrontController extends Controller
{
    public function show(): JsonResponse
    {
        $page = PageConfig::where('slug', 'home')->firstOrFail();
        return response()->json(['page' => $page]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'seo_title' => ['required', 'string', 'min:3', 'max:160'],
            'seo_description' => ['required', 'string', 'min:5', 'max:320'],
            'seo_keywords' => ['nullable', 'string', 'max:255'],
            'hero_badge' => ['required', 'string', 'max:80'],
            'hero_title' => ['required', 'string', 'min:3', 'max:180'],
            'hero_subtitle' => ['required', 'string', 'min:5', 'max:400'],
            'hero_cta_text' => ['required', 'string', 'max:60'],
            'hero_cta_url' => ['nullable', 'string', 'max:255'],
            'hero_accent' => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'sections' => ['required', 'array', 'min:1'],
            'sections.*.id' => ['required', 'string'],
            'sections.*.type' => ['required', 'in:hero,features,promo,testimonials'],
            'sections.*.label' => ['required', 'string'],
            'sections.*.visible' => ['required', 'boolean'],
        ]);

        $page = PageConfig::where('slug', 'home')->firstOrFail();
        $page->update([
            'seo_title' => $validated['seo_title'],
            'seo_description' => $validated['seo_description'],
            'seo_keywords' => $validated['seo_keywords'] ?? $page->seo_keywords,
            'hero_badge' => $validated['hero_badge'],
            'hero_title' => $validated['hero_title'],
            'hero_subtitle' => $validated['hero_subtitle'],
            'hero_cta_text' => $validated['hero_cta_text'],
            'hero_cta_url' => $validated['hero_cta_url'] ?? '#',
            'hero_accent' => $validated['hero_accent'],
            'sections' => $request->input('sections'),
        ]);

        return response()->json([
            'page' => $page->fresh(),
            'message' => 'Storefront banner, section order, and SEO meta published live.',
        ]);
    }
}
