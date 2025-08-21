<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class FileUploadService
{
    /**
     * Upload audio file.
     */
    public function uploadAudio(UploadedFile $file): array
    {
        // Validate file type
        $allowedMimes = ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'];
        if (!in_array($file->getMimeType(), $allowedMimes)) {
            throw new \Exception('Invalid audio file type');
        }

        // Validate file size (max 20MB)
        if ($file->getSize() > 20 * 1024 * 1024) {
            throw new \Exception('Audio file too large. Maximum size is 20MB');
        }

        // Generate unique filename
        $filename = Str::random(40) . '.' . $file->getClientOriginalExtension();
        $path = 'songs/' . $filename;

        // Store file
        Storage::disk('public')->putFileAs('songs', $file, $filename);

        return [
            'path' => $path,
            'size' => $file->getSize(),
            'original_name' => $file->getClientOriginalName(),
        ];
    }

    /**
     * Upload cover image.
     */
    public function uploadCoverImage(UploadedFile $file): string
    {
        // Validate file type
        $allowedMimes = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
        if (!in_array($file->getMimeType(), $allowedMimes)) {
            throw new \Exception('Invalid image file type');
        }

        // Validate file size (max 2MB)
        if ($file->getSize() > 2 * 1024 * 1024) {
            throw new \Exception('Image file too large. Maximum size is 2MB');
        }

        // Process image
        $manager = new ImageManager(new Driver());
        $image = $manager->read($file);
        
        // Resize to 400x400
        $image->resize(400, 400);

        // Generate unique filename
        $filename = Str::random(40) . '.jpg';
        $path = 'covers/' . $filename;

        // Store processed image
        Storage::disk('public')->put($path, $image->toJpeg(80));

        return $path;
    }

    /**
     * Delete file from storage.
     */
    public function deleteFile(string $path): bool
    {
        if (Storage::disk('public')->exists($path)) {
            return Storage::disk('public')->delete($path);
        }
        
        return true;
    }

    /**
     * Get file URL.
     */
    public function getFileUrl(string $path): string
    {
        return Storage::disk('public')->url($path);
    }

    /**
     * Get file size in human readable format.
     */
    public function formatFileSize(int $bytes): string
    {
        $units = ['B', 'KB', 'MB', 'GB'];
        
        for ($i = 0; $bytes > 1024; $i++) {
            $bytes /= 1024;
        }
        
        return round($bytes, 2) . ' ' . $units[$i];
    }

    /**
     * Validate audio file metadata.
     */
    public function getAudioMetadata(string $filePath): array
    {
        $metadata = [];
        
        try {
            // You can use getID3 library for more detailed metadata extraction
            // For now, we'll return basic info
            $metadata = [
                'duration' => null, // Would need getID3 or similar library
                'bitrate' => null,
                'format' => pathinfo($filePath, PATHINFO_EXTENSION),
            ];
        } catch (\Exception $e) {
            // If metadata extraction fails, return empty array
        }
        
        return $metadata;
    }

    /**
     * Create storage directories if they don't exist.
     */
    public function ensureDirectoriesExist(): void
    {
        $directories = ['songs', 'covers'];
        
        foreach ($directories as $directory) {
            if (!Storage::disk('public')->exists($directory)) {
                Storage::disk('public')->makeDirectory($directory);
            }
        }
    }
}
