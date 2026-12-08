import { PrinterError } from '../../core';
import type { Printer } from '../Printer';
import type { PrinterStatusResponse } from '../types';

function wait(ms: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function tryToConnectUntil(
  printer: Printer,
  predicate: (status: PrinterStatusResponse) => boolean,
  timeout: number = 10000
) {
  const deadline = Date.now() + timeout;
  let lastError: unknown = null;

  while (true) {
    try {
      await printer.connect(1500);
      lastError = null;
    } catch (error) {
      lastError = error;
    }

    const status = await printer.getStatus();
    if (predicate(status)) {
      return;
    }

    if (Date.now() >= deadline) {
      if (lastError instanceof Error) {
        throw lastError;
      }
      throw new PrinterError({
        status: 'ERR_TIMEOUT',
        message:
          'Failed to communicate with the devices within the specified time.',
        methodName: 'tryToConnectUntil',
      });
    }

    await wait(250);
  }
}
