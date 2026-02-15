import { render, screen } from '@testing-library/react';
import { Skeleton } from '../Skeleton';

describe('Skeleton', () => {
  it('should render skeleton with default classes', () => {
    render(<Skeleton />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveClass('animate-pulse');
    expect(skeleton).toHaveClass('bg-slate-200');
    expect(skeleton).toHaveClass('rounded');
  });

  it('should render skeleton with custom className', () => {
    render(<Skeleton className="h-10 w-20" />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toHaveClass('h-10');
    expect(skeleton).toHaveClass('w-20');
  });

  it('should render skeleton with wave animation', () => {
    render(<Skeleton animation="wave" />);
    const skeleton = screen.getByRole('status');
    expect(skeleton).toHaveClass('animate-wave');
  });

  it('should have sr-only span for accessibility', () => {
    render(<Skeleton />);
    const srOnly = screen.getByText('Loading...');
    expect(srOnly).toBeInTheDocument();
    expect(srOnly).toHaveClass('sr-only');
  });
});
