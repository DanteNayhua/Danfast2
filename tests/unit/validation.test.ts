import { describe, expect, it } from 'vitest';
import { getDefaultMenuImage } from '../../src/config/constants';
import type { MenuCategory } from '../../src/types/domain';
import { readAndOptimizeImageFile } from '../../src/utils/imageFile';
import { validateMenuImageUrl } from '../../src/utils/validation';

describe('validation utils — menu imageUrl y SVG por categoría (RN-09)', () => {
  it('permite URL vacía para usar el SVG por defecto', () => {
    expect(validateMenuImageUrl('')).toEqual({ valid: true, normalized: '' });
    expect(validateMenuImageUrl('   ')).toEqual({ valid: true, normalized: '' });
  });

  it('acepta URLs con https://, http:// o data:image/', () => {
    expect(validateMenuImageUrl('  https://cdn.danfast.app/burger.jpg  ')).toEqual({
      valid: true,
      normalized: 'https://cdn.danfast.app/burger.jpg',
    });
    expect(validateMenuImageUrl('http://localhost:8080/pollo.png')).toEqual({
      valid: true,
      normalized: 'http://localhost:8080/pollo.png',
    });
    expect(validateMenuImageUrl('data:image/svg+xml;utf8,<svg></svg>')).toEqual({
      valid: true,
      normalized: 'data:image/svg+xml;utf8,<svg></svg>',
    });
  });

  it('rechaza URLs con esquemas inválidos o rutas relativas', () => {
    expect(validateMenuImageUrl('ftp://files.example.com/img.png').valid).toBe(false);
    expect(validateMenuImageUrl('javascript:alert(1)').valid).toBe(false);
    expect(validateMenuImageUrl('/local/burger.png').valid).toBe(false);
    expect(validateMenuImageUrl('https://').valid).toBe(false);
  });

  it('retorna un data URI SVG válido para cada categoría del menú', () => {
    const categories: MenuCategory[] = ['combos', 'burgers', 'pollo', 'snacks', 'bebidas'];
    for (const category of categories) {
      const svg = getDefaultMenuImage(category);
      expect(svg.startsWith('data:image/svg+xml')).toBe(true);
    }
  });

  it('lee un archivo de imagen válido y rechaza archivos que no son imagen', async () => {
    const txtFile = new File(['hola'], 'nota.txt', { type: 'text/plain' });
    await expect(readAndOptimizeImageFile(txtFile)).rejects.toThrow(
      /archivo de imagen válido/i,
    );

    const svgFile = new File(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], 'icono.svg', {
      type: 'image/svg+xml',
    });
    const dataUrl = await readAndOptimizeImageFile(svgFile);
    expect(dataUrl.startsWith('data:image/svg+xml')).toBe(true);
  });
});
