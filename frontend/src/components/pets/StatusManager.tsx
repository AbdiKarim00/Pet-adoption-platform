'use client';

import { useState } from 'react';
import { ListingStatus } from '@/types';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';

interface StatusManagerProps {
  currentStatus: ListingStatus;
  petName: string;
  onStatusChange: (newStatus: ListingStatus) => Promise<void>;
}

export const StatusManager: React.FC<StatusManagerProps> = ({
  currentStatus,
  petName,
  onStatusChange,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<ListingStatus | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const statusOptions: { value: ListingStatus; label: string; description: string; color: string }[] = [
    {
      value: 'available',
      label: 'Available',
      description: 'Pet is available for adoption and visible in search results',
      color: 'bg-green-100 text-green-800 border-green-300',
    },
    {
      value: 'pending',
      label: 'Pending',
      description: 'Adoption application is being processed',
      color: 'bg-yellow-100 text-yellow-800 border-yellow-300',
    },
    {
      value: 'adopted',
      label: 'Adopted',
      description: 'Pet has been adopted and will be removed from search results',
      color: 'bg-blue-100 text-blue-800 border-blue-300',
    },
    {
      value: 'fostered',
      label: 'Fostered',
      description: 'Pet is currently in foster care',
      color: 'bg-purple-100 text-purple-800 border-purple-300',
    },
  ];

  const currentStatusInfo = statusOptions.find((opt) => opt.value === currentStatus);

  const handleStatusClick = (status: ListingStatus) => {
    if (status !== currentStatus) {
      setSelectedStatus(status);
      setIsModalOpen(true);
      setError(null);
    }
  };

  const handleConfirmChange = async () => {
    if (!selectedStatus) return;

    setIsUpdating(true);
    setError(null);

    try {
      await onStatusChange(selectedStatus);
      setIsModalOpen(false);
      setSelectedStatus(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update status';
      setError(message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setSelectedStatus(null);
    setError(null);
  };

  const selectedStatusInfo = statusOptions.find((opt) => opt.value === selectedStatus);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-2">Current Status</h3>
        <div className={`inline-flex items-center px-3 py-2 rounded-lg border ${currentStatusInfo?.color}`}>
          <span className="font-medium">{currentStatusInfo?.label}</span>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium text-gray-700 mb-2">Change Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleStatusClick(option.value)}
              disabled={option.value === currentStatus}
              className={`
                p-3 rounded-lg border-2 text-left transition-all
                ${option.value === currentStatus
                  ? 'border-gray-300 bg-gray-50 cursor-not-allowed opacity-50'
                  : 'border-gray-300 hover:border-[#0066CC] hover:shadow-md cursor-pointer'
                }
              `}
            >
              <div className="font-medium text-sm text-gray-900">{option.label}</div>
              <div className="text-xs text-gray-500 mt-1">{option.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal isOpen={isModalOpen} onClose={handleCancel}>
        <Modal.Header onClose={handleCancel}>
          Confirm Status Change
        </Modal.Header>
        <Modal.Body>
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <div className="space-y-4">
            <p className="text-gray-700">
              Are you sure you want to change the status of <strong>{petName}</strong>?
            </p>

            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">From:</span>
                <span className={`px-2 py-1 rounded text-sm ${currentStatusInfo?.color}`}>
                  {currentStatusInfo?.label}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">To:</span>
                <span className={`px-2 py-1 rounded text-sm ${selectedStatusInfo?.color}`}>
                  {selectedStatusInfo?.label}
                </span>
              </div>
            </div>

            {selectedStatus === 'adopted' && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                  <strong>Note:</strong> Marking this pet as adopted will remove it from active search results.
                </p>
              </div>
            )}
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={handleCancel}
            disabled={isUpdating}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirmChange}
            loading={isUpdating}
            disabled={isUpdating}
          >
            Confirm Change
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};
