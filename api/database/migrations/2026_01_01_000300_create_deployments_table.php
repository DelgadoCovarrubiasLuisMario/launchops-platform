<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('deployments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained()->cascadeOnDelete();
            $table->foreignId('triggered_by_id')->constrained('users')->cascadeOnDelete();
            $table->string('environment', 40);
            $table->string('version', 40);
            $table->string('status', 20)->default('queued');
            $table->unsignedInteger('duration_seconds')->nullable();
            $table->timestamps();

            $table->index(['status', 'created_at']);
            $table->index(['environment', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('deployments');
    }
};
