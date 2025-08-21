<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Song;
use App\Models\EmailNotification;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;

class SongController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $query = Song::with('uploader')->active();

        // Search functionality
        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('artist', 'like', "%{$search}%")
                  ->orWhere('genre', 'like', "%{$search}%");
            });
        }

        // Filter by genre
        if ($request->has('genre')) {
            $query->where('genre', $request->genre);
        }

        // Filter featured songs
        if ($request->has('featured') && $request->featured) {
            $query->featured();
        }

        // Sort options
        $sortBy = $request->get('sort_by', 'created_at');
        $sortOrder = $request->get('sort_order', 'desc');

        if (in_array($sortBy, ['title', 'artist', 'download_count', 'created_at'])) {
            $query->orderBy($sortBy, $sortOrder);
        }

        $songs = $query->paginate(12);

        return response()->json([
            'success' => true,
            'data' => $songs,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'artist' => 'required|string|max:255',
            'description' => 'nullable|string',
            'genre' => 'nullable|string|max:100',
            'audio_file' => 'required|file|mimes:mp3,wav,ogg,m4a|max:20480', // 20MB max
            'cover_image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048', // 2MB max
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            // Store audio file
            $audioFile = $request->file('audio_file');
            $audioPath = $audioFile->store('songs', 'public');

            // Store cover image if provided (with graceful fallback)
            $coverPath = null;
            if ($request->hasFile('cover_image')) {
                $coverFile = $request->file('cover_image');
                try {
                    $manager = new ImageManager(new Driver());
                    $image = $manager->read($coverFile);
                    $image->resize(400, 400);
                    $coverFileName = Str::random(40) . '.jpg';
                    $coverPath = 'covers/' . $coverFileName;
                    Storage::disk('public')->put($coverPath, $image->toJpeg(80));
                } catch (\Throwable $t) {
                    // Fallback: store original image without processing
                    $stored = $coverFile->store('covers', 'public');
                    if ($stored) {
                        $coverPath = $stored;
                    }
                }
            }

            // Create song record
            $song = Song::create([
                'title' => $request->title,
                'artist' => $request->artist,
                'description' => $request->description,
                'genre' => $request->genre,
                'file_path' => $audioPath,
                'cover_image' => $coverPath,
                'file_size' => $audioFile->getSize(),
                'uploaded_by' => Auth::id(),
            ]);

            // Create email notification for new song
            $this->createEmailNotification($song);

            return response()->json([
                'success' => true,
                'message' => 'Song uploaded successfully',
                'data' => $song->load('uploader'),
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to upload song',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        $song = Song::with('uploader')->active()->find($id);

        if (!$song) {
            return response()->json([
                'success' => false,
                'message' => 'Song not found',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $song,
        ]);
    }

    /**
     * Download song file.
     */
    public function download(string $id)
    {
        $song = Song::active()->find($id);

        if (!$song) {
            return response()->json([
                'success' => false,
                'message' => 'Song not found',
            ], 404);
        }

        // Increment download count
        $song->increment('download_count');

        $filePath = storage_path('app/public/' . $song->file_path);

        if (!file_exists($filePath)) {
            return response()->json([
                'success' => false,
                'message' => 'File not found',
            ], 404);
        }

        return response()->download($filePath, $song->title . ' - ' . $song->artist . '.mp3');
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $song = Song::find($id);

        if (!$song) {
            return response()->json([
                'success' => false,
                'message' => 'Song not found',
            ], 404);
        }

        // Check if user owns the song
        if ($song->uploaded_by !== Auth::id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        $validator = Validator::make($request->all(), [
            'title' => 'sometimes|required|string|max:255',
            'artist' => 'sometimes|required|string|max:255',
            'description' => 'nullable|string',
            'genre' => 'nullable|string|max:100',
            'is_featured' => 'sometimes|boolean',
            'cover_image' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $updateData = $request->only(['title', 'artist', 'description', 'genre', 'is_featured']);

            // Handle cover image update
            if ($request->hasFile('cover_image')) {
                // Delete old cover image
                if ($song->cover_image) {
                    Storage::disk('public')->delete($song->cover_image);
                }

                $coverFile = $request->file('cover_image');
                $manager = new ImageManager(new Driver());
                $image = $manager->read($coverFile);
                $image->resize(400, 400);

                $coverFileName = Str::random(40) . '.jpg';
                $coverPath = 'covers/' . $coverFileName;
                Storage::disk('public')->put($coverPath, $image->toJpeg(80));

                $updateData['cover_image'] = $coverPath;
            }

            $song->update($updateData);

            return response()->json([
                'success' => true,
                'message' => 'Song updated successfully',
                'data' => $song->load('uploader'),
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to update song',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $song = Song::find($id);

        if (!$song) {
            return response()->json([
                'success' => false,
                'message' => 'Song not found',
            ], 404);
        }

        // Check if user owns the song
        if ($song->uploaded_by !== Auth::id()) {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized',
            ], 403);
        }

        try {
            // Delete files
            if ($song->file_path) {
                Storage::disk('public')->delete($song->file_path);
            }
            if ($song->cover_image) {
                Storage::disk('public')->delete($song->cover_image);
            }

            $song->delete();

            return response()->json([
                'success' => true,
                'message' => 'Song deleted successfully',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to delete song',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Create email notification for new song.
     */
    private function createEmailNotification(Song $song)
    {
        $subscriberCount = Subscription::active()->count();

        if ($subscriberCount > 0) {
            EmailNotification::create([
                'song_id' => $song->id,
                'subject' => 'New Song Available: ' . $song->title,
                'message' => "A new song '{$song->title}' by {$song->artist} has been added to BoxMusic. Download it now!",
                'total_subscribers' => $subscriberCount,
            ]);
        }
    }
}
