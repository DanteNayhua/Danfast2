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
import { getDefaultMenuImage } from '../../src/config/constants';
import { DEMO_KEYS, getDemoMenu } from '../../src/services/localDemoStore';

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

  it('permite al admin seleccionar imagen o usar SVG, crear, editar y eliminar platillo con confirmación', async () => {
    const user = userEvent.setup({ applyAccept: false });
    localStorage.setItem(
      DEMO_KEYS.users,
      JSON.stringify([
        {
          uid: 'admin-1',
          email: 'admin@danfast.test',
          displayName: 'Admin Danfast',
          role: 'admin',
          createdAt: '2026-12-14T12:00:00.000Z',
        },
      ]),
    );
    localStorage.setItem(DEMO_KEYS.sessionUid, 'admin-1');
    window.history.pushState({}, '', '/admin');

    render(<App />);

    await user.click(screen.getByRole('button', { name: /Menú \(/i }));

    // 1. Archivo no-imagen muestra alerta de error
    const badFile = new File(['not-an-image'], 'doc.txt', { type: 'text/plain' });
    await user.upload(screen.getByLabelText(/Seleccionar imagen/i), badFile);
    expect(await screen.findByRole('alert')).toHaveTextContent(/archivo de imagen válido/i);

    // 2. Selección de imagen válida actualiza vista previa y crea platillo
    const pngFile = new File(['fake-png-bytes'], 'burger.png', { type: 'image/png' });
    await user.upload(screen.getByLabelText(/Seleccionar imagen/i), pngFile);
    expect(await screen.findByText(/Imagen seleccionada: burger\.png/i)).toBeInTheDocument();
    const previewImg = screen.getByAltText('Vista previa del platillo') as HTMLImageElement;
    expect(previewImg.src.startsWith('data:image/png')).toBe(true);

    await user.type(screen.getByPlaceholderText('Nombre del platillo'), 'Burger Especial');
    await user.click(screen.getByRole('button', { name: 'Crear platillo' }));

    expect(await screen.findByText('Burger Especial')).toBeInTheDocument();
    expect(
      getDemoMenu()
        .find((m) => m.name === 'Burger Especial')
        ?.imageUrl.startsWith('data:image/png'),
    ).toBe(true);

    // 3. Creación sin archivo -> usa SVG por defecto de la categoría seleccionada
    await user.type(screen.getByPlaceholderText('Nombre del platillo'), 'Malteada Default');
    await user.selectOptions(screen.getByRole('combobox'), 'bebidas');
    await user.click(screen.getByRole('button', { name: 'Crear platillo' }));

    expect(await screen.findByText('Malteada Default')).toBeInTheDocument();
    expect(getDemoMenu().find((m) => m.name === 'Malteada Default')?.imageUrl).toBe(
      getDefaultMenuImage('bebidas'),
    );

    // 4. Edición de platillo existente
    await user.click(screen.getByRole('button', { name: 'Editar Burger Especial' }));
    expect(screen.getByText('Editar platillo')).toBeInTheDocument();
    const nameInput = screen.getByPlaceholderText('Nombre del platillo');
    await user.clear(nameInput);
    await user.type(nameInput, 'Burger Deluxe');
    await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));

    expect(await screen.findByText('Burger Deluxe')).toBeInTheDocument();
    expect(screen.queryByText('Burger Especial')).not.toBeInTheDocument();
    expect(screen.getByText('Nuevo platillo')).toBeInTheDocument();

    // 5. Eliminación cancelada mantiene el platillo; eliminación confirmada lo borra
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValueOnce(false);
    await user.click(screen.getByRole('button', { name: 'Eliminar Burger Deluxe' }));
    expect(confirmSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Burger Deluxe')).toBeInTheDocument();

    confirmSpy.mockReturnValueOnce(true);
    await user.click(screen.getByRole('button', { name: 'Eliminar Burger Deluxe' }));
    expect(confirmSpy).toHaveBeenCalledTimes(2);
    expect(screen.queryByText('Burger Deluxe')).not.toBeInTheDocument();
    confirmSpy.mockRestore();
  });
});
