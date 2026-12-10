import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AuthModal } from '@/components/auth/AuthModal';
import { useAuthStore } from '@/store/useAuthStore';

describe('AuthModal (Login, Cadastro e Google OAuth)', () => {
  const signInMock = vi.fn();
  const signUpMock = vi.fn();
  const signInWithGoogleMock = vi.fn();
  const resetPasswordMock = vi.fn();
  const clearErrorMock = vi.fn();

  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    useAuthStore.setState({
      configured: true,
      initialized: true,
      loading: false,
      user: null,
      error: null,
      signIn: signInMock,
      signUp: signUpMock,
      signInWithGoogle: signInWithGoogleMock,
      resetPassword: resetPasswordMock,
      clearError: clearErrorMock,
    });
  });

  it('exibe layout de login limpo com botão de Google, Esqueceu a senha e troca para cadastro', () => {
    render(<AuthModal onClose={vi.fn()} />);

    expect(screen.getByText('Bem-vindo de volta')).toBeTruthy();
    expect(screen.getByLabelText('E-mail')).toBeTruthy();
    expect(screen.getByLabelText('Senha')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Entrar' })).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Entrar com Google' })
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Link Mágico/i })
    ).toBeNull();
    expect(
      screen.getByRole('button', { name: 'Esqueceu a senha?' })
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeTruthy();
  });

  it('aciona signInWithGoogle ao clicar no botão do Google', async () => {
    signInWithGoogleMock.mockResolvedValueOnce(undefined);
    render(<AuthModal onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Entrar com Google' }));

    await waitFor(() => {
      expect(signInWithGoogleMock).toHaveBeenCalledTimes(1);
    });
  });

  it('alterna entre Login, Cadastro e Recuperação de Senha', () => {
    render(<AuthModal onClose={vi.fn()} />);

    // Ir para cadastro
    fireEvent.click(screen.getByRole('button', { name: 'Criar conta' }));
    expect(screen.getByText('Crie sua conta')).toBeTruthy();
    expect(screen.getByLabelText('Nome de exibição')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Cadastrar com Google' })
    ).toBeTruthy();

    // Voltar para login
    fireEvent.click(screen.getByRole('button', { name: 'Entrar' }));
    expect(screen.getByText('Bem-vindo de volta')).toBeTruthy();

    // Ir para recuperação de senha
    fireEvent.click(screen.getByRole('button', { name: 'Esqueceu a senha?' }));
    expect(screen.getByText('Recuperar senha')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Enviar link de recuperação' })
    ).toBeTruthy();

    // Voltar para login
    fireEvent.click(screen.getByRole('button', { name: 'Voltar ao login' }));
    expect(screen.getByText('Bem-vindo de volta')).toBeTruthy();
  });

  it('envia e-mail de recuperação de senha corretamente', async () => {
    resetPasswordMock.mockResolvedValueOnce(undefined);
    render(<AuthModal onClose={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Esqueceu a senha?' }));
    fireEvent.change(screen.getByLabelText('E-mail'), {
      target: { value: 'jogador@skyfall.rpg' },
    });
    fireEvent.click(
      screen.getByRole('button', { name: 'Enviar link de recuperação' })
    );

    await waitFor(() => {
      expect(resetPasswordMock).toHaveBeenCalledWith('jogador@skyfall.rpg');
      expect(
        screen.getByText(/Enviamos um link de recuperação/i)
      ).toBeTruthy();
    });
  });
});
