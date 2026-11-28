import { useRef, useState } from 'react';

export function useSubmit() {
  const active = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(action: () => Promise<void>) {
    if (active.current) return;
    active.current = true;
    setPending(true);
    setError('');
    try {
      await action();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Não foi possível concluir a solicitação.');
    } finally {
      active.current = false;
      setPending(false);
    }
  }

  return { submit, pending, error, setError };
}
