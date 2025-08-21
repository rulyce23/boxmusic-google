<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Song Available - {{ $song->title }}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
        }
        .container {
            background-color: #ffffff;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 10px rgba(0,0,0,0.1);
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .logo {
            font-size: 28px;
            font-weight: bold;
            color: #6366f1;
            margin-bottom: 10px;
        }
        .song-info {
            background-color: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            margin: 20px 0;
            border-left: 4px solid #6366f1;
        }
        .song-title {
            font-size: 24px;
            font-weight: bold;
            color: #1f2937;
            margin-bottom: 5px;
        }
        .song-artist {
            font-size: 18px;
            color: #6b7280;
            margin-bottom: 10px;
        }
        .song-description {
            color: #4b5563;
            margin-bottom: 15px;
        }
        .download-btn {
            display: inline-block;
            background-color: #6366f1;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
            margin: 20px 0;
        }
        .download-btn:hover {
            background-color: #5856eb;
        }
        .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            text-align: center;
            color: #6b7280;
            font-size: 14px;
        }
        .unsubscribe {
            color: #9ca3af;
            text-decoration: none;
            font-size: 12px;
        }
        .cover-image {
            max-width: 200px;
            height: auto;
            border-radius: 8px;
            margin: 15px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <div class="logo">🎵 BoxMusic</div>
            <h1>New Song Available!</h1>
        </div>

        <div class="song-info">
            @if($song->cover_image)
                <img src="{{ asset('storage/' . $song->cover_image) }}" alt="{{ $song->title }} Cover" class="cover-image">
            @endif
            
            <div class="song-title">{{ $song->title }}</div>
            <div class="song-artist">by {{ $song->artist }}</div>
            
            @if($song->description)
                <div class="song-description">{{ $song->description }}</div>
            @endif
            
            @if($song->genre)
                <div style="color: #6366f1; font-weight: bold;">Genre: {{ $song->genre }}</div>
            @endif
        </div>

        <div style="text-align: center;">
            <a href="{{ url('/songs/' . $song->id . '/download') }}" class="download-btn">
                🎵 Download Now
            </a>
        </div>

        <div style="text-align: center; margin: 20px 0;">
            <p>Visit our website to discover more free music!</p>
            <a href="{{ url('/') }}" style="color: #6366f1; text-decoration: none;">
                Browse All Songs
            </a>
        </div>

        <div class="footer">
            <p>Hello {{ $subscription->name ?? 'Music Lover' }},</p>
            <p>You're receiving this email because you subscribed to BoxMusic notifications.</p>
            <p>We hope you enjoy this new addition to our collection!</p>
            
            <div style="margin-top: 20px;">
                <a href="{{ $unsubscribeUrl }}" class="unsubscribe">
                    Unsubscribe from these notifications
                </a>
            </div>
        </div>
    </div>
</body>
</html>
