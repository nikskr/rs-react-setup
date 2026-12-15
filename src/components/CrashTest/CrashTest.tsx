import { useState } from 'react';

export function CrashTest() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test render error triggered by CrashTest');
  }

  return (
    <button className="btn" type="button" onClick={() => setShouldThrow(true)}>
      Trigger test crash
    </button>
  );
}
