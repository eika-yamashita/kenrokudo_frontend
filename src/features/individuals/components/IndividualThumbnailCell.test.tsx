import { render, screen } from '@testing-library/react';
import { IndividualThumbnailCell } from './IndividualThumbnailCell';

describe('IndividualThumbnailCell', () => {
  it('renders the given thumbnail lazily without fetching images per row', () => {
    render(<IndividualThumbnailCell imageUrl="/media/individuals/0001/A/0001_A_1_thumb.jpg?v=1" alt="0001-A" />);

    const image = screen.getByRole('img', { name: '0001-A' });
    expect(image).toHaveAttribute('src', '/media/individuals/0001/A/0001_A_1_thumb.jpg?v=1');
    expect(image).toHaveAttribute('loading', 'lazy');
  });

  it('shows a placeholder when the individual has no image', () => {
    render(<IndividualThumbnailCell imageUrl={null} alt="0001-B" />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('No Image')).toBeInTheDocument();
  });
});
