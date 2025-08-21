<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreSongRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return auth()->check();
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'artist' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'genre' => 'nullable|string|max:100',
            'audio_file' => [
                'required',
                'file',
                'mimes:mp3,wav,ogg,m4a',
                'max:20480', // 20MB
            ],
            'cover_image' => [
                'nullable',
                'image',
                'mimes:jpeg,png,jpg,gif',
                'max:2048', // 2MB
            ],
        ];
    }

    /**
     * Get custom error messages.
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Song title is required',
            'artist.required' => 'Artist name is required',
            'audio_file.required' => 'Audio file is required',
            'audio_file.mimes' => 'Audio file must be in MP3, WAV, OGG, or M4A format',
            'audio_file.max' => 'Audio file size must not exceed 20MB',
            'cover_image.image' => 'Cover image must be a valid image file',
            'cover_image.mimes' => 'Cover image must be in JPEG, PNG, JPG, or GIF format',
            'cover_image.max' => 'Cover image size must not exceed 2MB',
        ];
    }
}
