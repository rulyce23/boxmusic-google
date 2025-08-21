<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SubscriptionController extends Controller
{
    /**
     * Subscribe to email notifications.
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|max:255',
            'name' => 'nullable|string|max:255',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            // Check if email already exists
            $existingSubscription = Subscription::where('email', $request->email)->first();

            if ($existingSubscription) {
                if ($existingSubscription->is_active) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Email is already subscribed',
                    ], 409);
                } else {
                    // Reactivate subscription
                    $existingSubscription->resubscribe();

                    return response()->json([
                        'success' => true,
                        'message' => 'Successfully resubscribed to email notifications',
                        'data' => $existingSubscription,
                    ]);
                }
            }

            // Create new subscription
            $subscription = Subscription::create([
                'email' => $request->email,
                'name' => $request->name,
                'subscribed_at' => now(),
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Successfully subscribed to email notifications',
                'data' => $subscription,
            ], 201);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to subscribe',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Unsubscribe from email notifications.
     */
    public function unsubscribe(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'token' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        try {
            $subscription = Subscription::where('unsubscribe_token', $request->token)->first();

            if (!$subscription) {
                return response()->json([
                    'success' => false,
                    'message' => 'Invalid unsubscribe token',
                ], 404);
            }

            if (!$subscription->is_active) {
                return response()->json([
                    'success' => false,
                    'message' => 'Email is already unsubscribed',
                ], 409);
            }

            $subscription->unsubscribe();

            return response()->json([
                'success' => true,
                'message' => 'Successfully unsubscribed from email notifications',
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to unsubscribe',
                'error' => $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get subscription statistics (admin only).
     */
    public function stats()
    {
        try {
            $totalSubscriptions = Subscription::count();
            $activeSubscriptions = Subscription::active()->count();
            $inactiveSubscriptions = $totalSubscriptions - $activeSubscriptions;

            return response()->json([
                'success' => true,
                'data' => [
                    'total' => $totalSubscriptions,
                    'active' => $activeSubscriptions,
                    'inactive' => $inactiveSubscriptions,
                ],
            ]);

        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Failed to get statistics',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
