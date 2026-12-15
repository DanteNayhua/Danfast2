import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

vi.mock('../../src/config/env', () => ({
  firebaseConfig: {
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
  },
  isFirebaseConfigured: false,
}));

import App from '../../src/App';

describe('Danfast App integration (local mode)', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  it('renderiza el catálogo inicial de Danfast y permite filtrar y agregar al carrito', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByText(/¿Qué se te antoja hoy\?/i)).toBeInTheDocument();
    expect(screen.getByText('Combo Danfast Doble')).toBeInTheDocument();
    expect(screen.getByText('Crispy Tenders x6')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Pollo' }));
    expect(screen.getByText('Crispy Tenders x6')).toBeInTheDocument();
    expect(screen.queryByText('Combo Danfast Doble')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Agregar Crispy Tenders x6/i }));
    expect(screen.getByText(/Ver carrito \(1 ítem\)/i)).toBeInTheDocument();
  });

  it('permite registrarse, confirmar un pedido pickup y visualizarlo en Mis Pedidos', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /Agregar Combo Danfast Doble/i }));
    await user.click(screen.getByLabelText('Abrir carrito'));

    expect(await screen.findByText('Tu Carrito')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Teléfono de contacto'), '5512345678');
    await user.click(screen.getByRole('button', { name: /Inicia sesión para confirmar/i }));

    expect(screen.getByText(/Bienvenido a Danfast/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    await user.type(screen.getByLabelText('Nombre completo'), 'Carlos Prueba');
    await user.type(screen.getByLabelText('Correo electrónico'), 'carlos@danfast.test');
    await user.type(screen.getByLabelText('Contraseña'), '123456');
    await user.click(screen.getByRole('button', { name: 'Registrarme' }));

    expect(await screen.findByText('Tu Carrito')).toBeInTheDocument();
    await user.type(screen.getByLabelText('Teléfono de contacto'), '5512345678');
    await user.click(screen.getByRole('button', { name: /Confirmar pedido/i }));

    expect(await screen.findByText('Mis Pedidos')).toBeInTheDocument();
    expect(await screen.findByText('Pendiente')).toBeInTheDocument();
    expect(screen.getByText(/1x Combo Danfast Doble/i)).toBeInTheDocument();
  });

  it('bloquea acceso a /admin para clientes no administradores', async () => {
    window.history.pushState({}, '', '/admin');
    render(<App />);
    expect(screen.getByText('Acceso restringido')).toBeInTheDocument();
  });
});
