import { render, screen } from '@testing-library/react';
import {
  CardSkeleton,
  ListItemSkeleton,
  TableRowSkeleton,
  FormFieldSkeleton,
  ImageSkeleton,
  ButtonSkeleton,
} from '../Skeletons';

describe('Skeleton Components', () => {
  describe('CardSkeleton', () => {
    it('should render card skeleton', () => {
      render(<CardSkeleton />);
      expect(screen.getByRole('status')).toBeInTheDocument();
    });
  });

  describe('ListItemSkeleton', () => {
    it('should render list item skeleton', () => {
      render(<ListItemSkeleton />);
      expect(screen.getByRole('status')).toBeInTheDocument();
    });
  });

  describe('TableRowSkeleton', () => {
    it('should render table row skeleton with default columns', () => {
      render(<TableRowSkeleton />);
      const rows = document.querySelectorAll('tr');
      expect(rows.length).toBe(1);
    });

    it('should render table row skeleton with custom columns', () => {
      render(<TableRowSkeleton columns={3} />);
      const cells = document.querySelectorAll('td');
      expect(cells.length).toBe(3);
    });
  });

  describe('FormFieldSkeleton', () => {
    it('should render form field skeleton', () => {
      render(<FormFieldSkeleton />);
      expect(screen.getByRole('status')).toBeInTheDocument();
    });
  });

  describe('ImageSkeleton', () => {
    it('should render image skeleton with default dimensions', () => {
      render(<ImageSkeleton />);
      const container = document.querySelector('div');
      expect(container).toHaveStyle('width: 100%');
      expect(container).toHaveStyle('height: 200px');
    });

    it('should render image skeleton with custom dimensions', () => {
      render(<ImageSkeleton width="300px" height="150px" />);
      const container = document.querySelector('div');
      expect(container).toHaveStyle('width: 300px');
      expect(container).toHaveStyle('height: 150px');
    });
  });

  describe('ButtonSkeleton', () => {
    it('should render small button skeleton', () => {
      render(<ButtonSkeleton size="sm" />);
      const skeleton = screen.getByRole('status');
      expect(skeleton).toHaveClass('h-8');
      expect(skeleton).toHaveClass('w-24');
    });

    it('should render medium button skeleton', () => {
      render(<ButtonSkeleton size="md" />);
      const skeleton = screen.getByRole('status');
      expect(skeleton).toHaveClass('h-10');
      expect(skeleton).toHaveClass('w-32');
    });

    it('should render large button skeleton', () => {
      render(<ButtonSkeleton size="lg" />);
      const skeleton = screen.getByRole('status');
      expect(skeleton).toHaveClass('h-12');
      expect(skeleton).toHaveClass('w-48');
    });
  });
});
