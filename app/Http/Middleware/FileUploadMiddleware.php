<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class FileUploadMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Check if user is authenticated for file uploads
        if (!auth()->check()) {
            return response()->json([
                'success' => false,
                'message' => 'Authentication required for file uploads',
            ], 401);
        }

        // Set upload limits
        ini_set('upload_max_filesize', '25M');
        ini_set('post_max_size', '30M');
        ini_set('max_execution_time', 300); // 5 minutes
        ini_set('memory_limit', '256M');

        return $next($request);
    }
}
