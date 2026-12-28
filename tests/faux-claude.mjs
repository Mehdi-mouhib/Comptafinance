/* Imitation de l'API Claude pour les essais : réponses en flux, sans appel réel. */
export const claude = { demandes: [], mode: 'normal' };
export function installerClaude() {
  process.env.TUTEUR_CLE_CLAUDE = 'cle_factice';
  const avant = globalThis.fetch;
  globalThis.fetch = async (u, o = {}) => {
    if (!String(u?.url || u).startsWith('https://api.anthropic.com/')) return avant(u, o);
    claude.demandes.push(JSON.parse(o.body));
    if (claude.mode === 'panne') return new Response(JSON.stringify({ type: 'error', error: { type: 'authentication_error', message: 'clé refusée' } }), { status: 401, headers: { 'content-type': 'application/json' } });
    const refus = claude.mode === 'refus', enc = new TextEncoder();
    const ev = [
      { type: 'message_start', message: { id: 'msg_1', type: 'message', role: 'assistant', model: 'claude-sonnet-5-6', content: [], stop_reason: null, stop_sequence: null, usage: { input_tokens: 900, output_tokens: 1 } } },
      ...(refus ? [] : [{ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
        ...['La TVA collectée est **', 'une dette', '** envers l\'État.\n- 1 000 × 20 % = 200 €\n', '- <img src=x onerror=alert(1)>'].map(text => ({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text } })),
        { type: 'content_block_stop', index: 0 }]),
      { type: 'message_delta', delta: { stop_reason: refus ? 'refusal' : claude.mode === 'long' ? 'max_tokens' : 'end_turn', stop_sequence: null }, usage: { output_tokens: 60 } }, { type: 'message_stop' }];
    return new Response(new ReadableStream({ async start(k) { for (const e of ev) { k.enqueue(enc.encode(`event: ${e.type}\ndata: ${JSON.stringify(e)}\n\n`)); await new Promise(r => setTimeout(r, 5)); } k.close(); } }), { headers: { 'content-type': 'text/event-stream' } });
  };
}
