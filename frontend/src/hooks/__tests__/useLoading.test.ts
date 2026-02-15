import { renderHook, act } from '@testing-library/react';
import { useLoading } from '../useLoading';

describe('useLoading', () => {
  it('should return initial state', () => {
    const { result } = renderHook(() => useLoading(() => Promise.resolve('data')));
    expect(result.current.data).toBeNull();
    expect(result.current.loadingState.isLoading).toBe(false);
    expect(result.current.loadingState.error).toBeNull();
  });

  it('should fetch data on mount', async () => {
    const fetchData = jest.fn(() => Promise.resolve('data'));
    const { result, waitFor } = renderHook(() => useLoading(fetchData, true));

    await waitFor(() => expect(result.current.data).toBe('data'));
    expect(fetchData).toHaveBeenCalled();
    expect(result.current.loadingState.isLoading).toBe(false);
  });

  it('should handle errors', async () => {
    const error = new Error('Failed to fetch');
    const fetchData = jest.fn(() => Promise.reject(error));
    const { result, waitFor } = renderHook(() => useLoading(fetchData, true));

    await waitFor(() => expect(result.current.loadingState.error).toBe(error));
    expect(result.current.loadingState.isLoading).toBe(false);
  });

  it('should refetch data', async () => {
    let callCount = 0;
    const fetchData = jest.fn(() => {
      callCount++;
      return Promise.resolve(`data-${callCount}`);
    });
    const { result, waitFor, rerender } = renderHook(
      ({ fetchFn }) => useLoading(fetchFn, false),
      { initialProps: { fetchFn: fetchData } }
    );

    // Initial render - no fetch
    expect(result.current.data).toBeNull();

    // Refetch
    act(() => {
      result.current.refetch();
    });

    await waitFor(() => expect(result.current.data).toBe('data-1'));
    expect(fetchData).toHaveBeenCalledTimes(1);

    // Refetch again
    act(() => {
      result.current.refetch();
    });

    await waitFor(() => expect(result.current.data).toBe('data-2'));
    expect(fetchData).toHaveBeenCalledTimes(2);
  });

  it('should retry on error', async () => {
    let attempt = 0;
    const fetchData = jest.fn(() => {
      attempt++;
      if (attempt < 2) {
        return Promise.reject(new Error('Failed'));
      }
      return Promise.resolve('success');
    });
    const { result, waitFor } = renderHook(() => useLoading(fetchData, true));

    // Wait for first failure
    await waitFor(() => expect(result.current.loadingState.error).toBeDefined());

    // Retry
    act(() => {
      result.current.loadingState.retry();
    });

    await waitFor(() => expect(result.current.data).toBe('success'));
    expect(fetchData).toHaveBeenCalledTimes(2);
  });

  it('should not fetch immediately if immediate is false', () => {
    const fetchData = jest.fn(() => Promise.resolve('data'));
    const { result } = renderHook(() => useLoading(fetchData, false));

    expect(result.current.data).toBeNull();
    expect(fetchData).not.toHaveBeenCalled();
  });
});
