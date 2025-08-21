<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Minimal polyfill untuk mb_split jika ekstensi mbstring tidak aktif di server
        if (!function_exists('mb_split')) {
            function mb_split($pattern, $string)
            {
                // Pastikan pattern dianggap sebagai regex unicode
                $delim = '/';
                $regex = $delim . $pattern . $delim . 'u';
                return preg_split($regex, $string);
            }
        }
    }
}
