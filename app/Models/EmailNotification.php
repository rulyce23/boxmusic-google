<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class EmailNotification extends Model
{
    use HasFactory;

    protected $fillable = [
        'song_id',
        'subject',
        'message',
        'total_subscribers',
        'sent_count',
        'failed_count',
        'status',
        'sent_at',
    ];

    protected $casts = [
        'sent_at' => 'datetime',
        'total_subscribers' => 'integer',
        'sent_count' => 'integer',
        'failed_count' => 'integer',
    ];

    /**
     * Get the song associated with this notification.
     */
    public function song()
    {
        return $this->belongsTo(Song::class);
    }

    /**
     * Scope to get pending notifications.
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope to get completed notifications.
     */
    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    /**
     * Mark notification as sending.
     */
    public function markAsSending()
    {
        $this->update(['status' => 'sending']);
    }

    /**
     * Mark notification as completed.
     */
    public function markAsCompleted()
    {
        $this->update([
            'status' => 'completed',
            'sent_at' => now(),
        ]);
    }

    /**
     * Mark notification as failed.
     */
    public function markAsFailed()
    {
        $this->update(['status' => 'failed']);
    }

    /**
     * Increment sent count.
     */
    public function incrementSentCount()
    {
        $this->increment('sent_count');
    }

    /**
     * Increment failed count.
     */
    public function incrementFailedCount()
    {
        $this->increment('failed_count');
    }
}
