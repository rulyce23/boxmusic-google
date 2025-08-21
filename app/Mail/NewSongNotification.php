<?php

namespace App\Mail;

use App\Models\Song;
use App\Models\Subscription;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewSongNotification extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public $song;
    public $subscription;

    /**
     * Create a new message instance.
     */
    public function __construct(Song $song, Subscription $subscription)
    {
        $this->song = $song;
        $this->subscription = $subscription;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'New Song Available: ' . $this->song->title,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.new-song-notification',
            with: [
                'song' => $this->song,
                'subscription' => $this->subscription,
                'unsubscribeUrl' => url('/unsubscribe?token=' . $this->subscription->unsubscribe_token),
            ],
        );
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
