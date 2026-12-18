import { describe, it, expect } from 'vitest';
import { segmentRichText } from './rich-text';

describe('segmentRichText', () => {
  it('texte simple sans maths', () => {
    const segs = segmentRichText('Bonjour le monde');
    expect(segs).toEqual([{ type: 'text', value: 'Bonjour le monde' }]);
  });

  it('math inline $…$', () => {
    const segs = segmentRichText('Le texte $x^{2} + y^{2}$ continue');
    expect(segs).toEqual([
      { type: 'text', value: 'Le texte ' },
      { type: 'math', value: 'x^{2} + y^{2}', display: false },
      { type: 'text', value: ' continue' },
    ]);
  });

  it('math bloc $$…$$', () => {
    const segs = segmentRichText('Avant $$\nE = m c^{2}\n$$ Après');
    expect(segs).toEqual([
      { type: 'text', value: 'Avant ' },
      { type: 'math', value: '\nE = m c^{2}\n', display: true },
      { type: 'text', value: ' Après' },
    ]);
  });

  it('dollars échappés \\$ deviennent des $ littéraux', () => {
    const segs = segmentRichText('Prix : 20 \\$ et 30 \\$');
    expect(segs).toEqual([
      { type: 'text', value: 'Prix : 20 $ et 30 $' },
    ]);
  });

  it('mélange $$ bloc, $ inline et \\$ échappé', () => {
    const segs = segmentRichText('Coût \\$50$$x^{2}$$et $y$');
    expect(segs).toEqual([
      { type: 'text', value: 'Coût $50' },
      { type: 'math', value: 'x^{2}', display: true },
      { type: 'text', value: 'et ' },
      { type: 'math', value: 'y', display: false },
    ]);
  });

  it('typographie française : NBSP avant : ; ? ! »', () => {
    const segs = segmentRichText('Note : voyons !');
    const txt = segs[0];
    expect(txt.type).toBe('text');
    expect((txt as { value: string }).value).toBe(`Note\u00A0: voyons\u00A0!`);
  });

  it('typographie française : NBSP après «', () => {
    const segs = segmentRichText('« citation »');
    const txt = segs[0];
    expect(txt.type).toBe('text');
    expect((txt as { value: string }).value).toBe(`«\u00A0citation »`);
  });

  it('n\'insère pas de NBSP si déjà présent', () => {
    const segs = segmentRichText(`déjà\u00A0: ok`);
    const txt = segs[0];
    expect((txt as { value: string }).value).toBe(`déjà\u00A0: ok`);
  });

  it('math non fermée reste du texte brut', () => {
    const segs = segmentRichText('Texte $ non fermé');
    expect(segs).toEqual([
      { type: 'text', value: 'Texte $ non fermé' },
    ]);
  });
});
