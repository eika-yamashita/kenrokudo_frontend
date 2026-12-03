import { render, screen } from '@testing-library/react';

let mockPathname = '/';

jest.mock('react-router-dom', () => {
  const React = require('react');

  return {
    __setMockPathname: (pathname) => {
      mockPathname = pathname;
    },
    BrowserRouter: ({ children }) => <div>{children}</div>,
    Routes: ({ children }) => <>{React.Children.toArray(children)[0]}</>,
    Route: ({ element }) => element,
    Link: ({ children, to }) => <a href={to}>{children}</a>,
    useLocation: () => ({ pathname: mockPathname }),
  };
}, { virtual: true });

import App from './App';
import { AppProviders } from './app/AppProviders';
import { __setMockPathname } from 'react-router-dom';

const renderApp = () => render(<AppProviders><App /></AppProviders>);

beforeEach(() => {
  __setMockPathname('/');
});

test('renders home page hero', () => {
  renderApp();
  expect(screen.getByRole('heading', { name: /KENROKUDO/i })).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /Leopard gecko portrait/i })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: /KENROKUDO/i })).toHaveAttribute('href', '/');
});

test('admin header title routes to admin top', () => {
  __setMockPathname('/admin/individuals');
  renderApp();
  expect(screen.getByRole('link', { name: /KENROKUDO/i })).toHaveAttribute('href', '/admin');
});
