<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PageConfig extends Model
{
    protected $fillable = [
        'slug',
        'seo_title',
        'seo_description',
        'seo_keywords',
        'hero_badge',
        'hero_title',
        'hero_subtitle',
        'hero_cta_text',
        'hero_cta_url',
        'hero_accent',
        'sections',
    ];

    protected $casts = [
        'sections' => 'array',
    ];
}
