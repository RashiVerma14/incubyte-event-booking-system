import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { LoginPage } from '../pages/LoginPage';

jest.mock('../hooks/useAuth');
const mockedUseAuth = useAuth as jest.MockedFunction<typeof useAuth>;

describe('LoginPage', () => {
  const loginMock = jest.fn();

  beforeEach(() => {
    loginMock.mockReset();
    mockedUseAuth.mockReturnValue({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
      isAdmin: false,
      login: loginMock,
      register: jest.fn(),
      logout: jest.fn(),
    });
  });

  function renderLogin() {
    return render(
      <MemoryRouter>
        <ToastProvider>
          <LoginPage />
        </ToastProvider>
      </MemoryRouter>,
    );
  }

  it('validates invalid email before submitting', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText(/email address/i), 'invalid-email');
    await user.type(screen.getByLabelText(/^password$/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/enter a valid email address/i);
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('toggles password visibility and submits valid credentials', async () => {
    const user = userEvent.setup();
    loginMock.mockResolvedValueOnce({
      id: 'u1',
      name: 'Aarav',
      email: 'aarav@example.com',
      role: 'USER',
    });

    renderLogin();

    const passwordInput = screen.getByLabelText(/^password$/i) as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput.type).toBe('text');

    await user.type(screen.getByLabelText(/email address/i), 'aarav@example.com');
    await user.type(passwordInput, 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith({
        email: 'aarav@example.com',
        password: 'Password123!',
      });
    });
  });
});
