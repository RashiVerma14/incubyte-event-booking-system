import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { RegisterPage } from '../pages/RegisterPage';

jest.mock('../hooks/useAuth');
const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('RegisterPage', () => {
  const registerMock = jest.fn();

  beforeEach(() => {
    registerMock.mockReset();
    mockedUseAuth.mockReturnValue({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
      isAdmin: false,
      login: jest.fn(),
      register: registerMock,
      logout: jest.fn(),
    });
  });

  function renderRegister() {
    return render(
      <MemoryRouter initialEntries={['/register']}>
        <ToastProvider>
          <Routes>
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/events" element={<div>Events Destination</div>} />
          </Routes>
        </ToastProvider>
      </MemoryRouter>,
    );
  }

  it('validates short password before submitting', async () => {
    const user = userEvent.setup();
    renderRegister();

    await user.type(screen.getByLabelText(/full name/i), 'Riya Verma');
    await user.type(screen.getByLabelText(/email address/i), 'riya@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'short');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/at least 8 characters/i);
    expect(registerMock).not.toHaveBeenCalled();
  });

  it('submits valid registration and redirects to events', async () => {
    const user = userEvent.setup();
    registerMock.mockResolvedValueOnce({
      id: 'u2',
      name: 'Riya Verma',
      email: 'riya@example.com',
      role: 'USER',
    });

    renderRegister();

    await user.type(screen.getByLabelText(/full name/i), 'Riya Verma');
    await user.type(screen.getByLabelText(/email address/i), 'riya@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(registerMock).toHaveBeenCalledWith({
        name: 'Riya Verma',
        email: 'riya@example.com',
        password: 'Password123!',
      });
      expect(screen.getByText('Events Destination')).toBeInTheDocument();
    });
  });
});
