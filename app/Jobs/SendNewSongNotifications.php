<?php

namespace App\Jobs;

use App\Mail\NewSongNotification;
use App\Models\EmailNotification;
use App\Models\Song;
use App\Models\Subscription;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;

class SendNewSongNotifications implements ShouldQueue
{
    use Queueable;

    public $emailNotification;

    /**
     * Create a new job instance.
     */
    public function __construct(EmailNotification $emailNotification)
    {
        $this->emailNotification = $emailNotification;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            // Mark notification as sending
            $this->emailNotification->markAsSending();

            $song = $this->emailNotification->song;
            $subscriptions = Subscription::active()->get();

            foreach ($subscriptions as $subscription) {
                try {
                    Mail::to($subscription->email)
                        ->send(new NewSongNotification($song, $subscription));

                    $this->emailNotification->incrementSentCount();

                } catch (\Exception $e) {
                    Log::error('Failed to send email to ' . $subscription->email . ': ' . $e->getMessage());
                    $this->emailNotification->incrementFailedCount();
                }
            }

            // Mark notification as completed
            $this->emailNotification->markAsCompleted();

        } catch (\Exception $e) {
            Log::error('Failed to send new song notifications: ' . $e->getMessage());
            $this->emailNotification->markAsFailed();
        }
    }

    /**
     * Handle a job failure.
     */
    public function failed(\Throwable $exception): void
    {
        Log::error('SendNewSongNotifications job failed: ' . $exception->getMessage());
        $this->emailNotification->markAsFailed();
    }
}
