<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->string('role', 20)->default('peserta')->after('email');
            $table->string('phone', 20)->nullable()->after('role');
            $table->string('district', 80)->nullable()->after('phone');
            $table->text('growth_goal')->nullable()->after('district');
            $table->boolean('is_active')->default(true)->after('growth_goal');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn([
                'role',
                'phone',
                'district',
                'growth_goal',
                'is_active',
            ]);
        });
    }
};
