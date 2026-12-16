<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('page_configs', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('seo_title');
            $table->text('seo_description');
            $table->string('seo_keywords')->nullable();
            $table->string('hero_badge');
            $table->string('hero_title');
            $table->text('hero_subtitle');
            $table->string('hero_cta_text');
            $table->string('hero_cta_url')->nullable();
            $table->string('hero_accent', 16)->default('#10b981');
            $table->json('sections');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('page_configs');
    }
};
