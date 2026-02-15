'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import { Donation } from '@/types';

interface DonationConfirmationProps {
  donation: Donation;
  recipientName: string;
  listingName?: string;
  onClose: () => void;
}

export const DonationConfirmation: React.FC<DonationConfirmationProps> = ({
  donation,
  recipientName,
  listingName,
  onClose,
}) => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      completed: {
        className: 'badge-success',
        label: 'Completed',
      },
      pending: {
        className: 'badge-warning',
        label: 'Pending',
      },
      failed: {
        className: 'badge-danger bg-red-100 text-red-800',
        label: 'Failed',
      },
      refunded: {
        className: 'badge bg-gray-100 text-gray-800',
        label: 'Refunded',
      },
    };

    const config = statusConfig[status as keyof typeof statusConfig] || {
      className: 'badge',
      label: status,
    };

    return <span className={`badge ${config.className}`}>{config.label}</span>;
  };

  return (
    <div className="space-y-6">
      {/* Success Header */}
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
          <svg
            className="h-10 w-10 text-green-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Thank You for Your Donation!
        </h2>
        <p className="text-gray-600">
          Your generous contribution helps support animal welfare in Kenya
        </p>
      </div>

      {/* Donation Details Card */}
      <div className="card">
        <div className="card-header">
          <h3 className="text-lg font-semibold text-gray-900">
            Donation Details
          </h3>
        </div>
        <div className="card-body space-y-4">
          {/* Transaction ID */}
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">
              Transaction ID:
            </span>
            <span className="text-sm text-gray-900 font-mono">
              {donation.transaction_id}
            </span>
          </div>

          {/* Status */}
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">Status:</span>
            {getStatusBadge(donation.status)}
          </div>

          {/* Date */}
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">Date:</span>
            <span className="text-sm text-gray-900">
              {formatDate(donation.created_at)}
            </span>
          </div>

          {/* Recipient */}
          <div className="flex justify-between items-start">
            <span className="text-sm font-medium text-gray-500">
              Recipient:
            </span>
            <span className="text-sm text-gray-900 text-right">
              {recipientName}
            </span>
          </div>

          {/* Pet Listing */}
          {listingName && (
            <div className="flex justify-between items-start">
              <span className="text-sm font-medium text-gray-500">
                For Pet:
              </span>
              <span className="text-sm text-gray-900 text-right">
                {listingName}
              </span>
            </div>
          )}

          {/* Anonymous */}
          {donation.is_anonymous && (
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-500">
                Anonymous:
              </span>
              <span className="text-sm text-gray-900">Yes</span>
            </div>
          )}

          {/* Payment Method */}
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-gray-500">
              Payment Method:
            </span>
            <span className="text-sm text-gray-900 capitalize">
              {donation.payment_method}
            </span>
          </div>

          {/* Amount Breakdown */}
          <div className="border-t border-gray-200 pt-4 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Donation Amount:</span>
              <span className="text-sm font-medium text-gray-900">
                ${donation.amount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Platform Fee:</span>
              <span className="text-sm text-gray-900">
                -${donation.platform_fee.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-gray-200">
              <span className="text-base font-semibold text-gray-700">
                Organization Receives:
              </span>
              <span className="text-base font-bold text-green-600">
                ${donation.net_amount.toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Message */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <svg
            className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          </svg>
          <div className="text-sm text-blue-800">
            <p className="font-medium mb-1">Receipt Sent</p>
            <p>
              A confirmation email with your donation receipt has been sent to
              your email address. The organization has also been notified of
              your contribution.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 pt-4">
        <Button type="button" variant="primary" onClick={onClose} fullWidth>
          Close
        </Button>
      </div>

      {/* Additional Info */}
      <div className="text-center text-xs text-gray-500">
        <p>
          Your donation helps provide food, shelter, medical care, and love to
          animals in need.
        </p>
        <p className="mt-1">
          For questions about your donation, please contact support.
        </p>
      </div>
    </div>
  );
};
