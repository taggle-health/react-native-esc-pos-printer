import { NativeModules, NativeEventEmitter, Platform } from 'react-native';
import type { Spec as NativeEscPosPrinterSpec } from './NativeEscPosPrinter';
import type { Spec as NativeEscPosPrinterDiscoverySpec } from './NativeEscPosPrinterDiscovery';

const isTurboModuleEnabled =
  !!global.__turboModuleProxy || !!global.RN$Bridgeless;

let EscPosPrinter: NativeEscPosPrinterSpec;
let EscPosPrinterDiscovery: NativeEscPosPrinterDiscoverySpec;

export type ScanDataSubscription = { remove: () => void };

// The TurboModule exposes scans as a codegen EventEmitter. The old
// architecture still emits through RCTEventEmitter.
const addScanDataListener = (
  handler: (event: { data: string }) => void
): ScanDataSubscription => {
  if (isTurboModuleEnabled) {
    return EscPosPrinter.onScanData((data: string) => handler({ data }));
  }
  const emitter = new NativeEventEmitter(NativeModules.EscPosPrinter);
  return emitter.addListener('onScanData', handler);
};

if (isTurboModuleEnabled) {
  EscPosPrinter = require('./NativeEscPosPrinter').default;
  EscPosPrinterDiscovery = require('./NativeEscPosPrinterDiscovery').default;
} else {
  const {
    EscPosPrinterDiscovery: OldArchEscPosPrinterDiscovery,
    EscPosPrinter: OldArchEscPosPrinter,
  } = NativeModules;
  const DiscoveryEventEmitter = new NativeEventEmitter(
    OldArchEscPosPrinterDiscovery
  );

  EscPosPrinterDiscovery = {
    ...NativeModules.EscPosPrinterDiscovery,
    onDiscovery: (callback: any) => {
      return DiscoveryEventEmitter.addListener('onDiscovery', callback);
    },
    ...(Platform.OS === 'android'
      ? {
          enableLocationSettingSuccess: (callback: any) => {
            return DiscoveryEventEmitter.addListener(
              'enableLocationSettingSuccess',
              callback
            );
          },
          enableLocationSettingFailure: (callback: any) => {
            return DiscoveryEventEmitter.addListener(
              'enableLocationSettingFailure',
              callback
            );
          },
        }
      : {}),
  };

  EscPosPrinter = OldArchEscPosPrinter;
}

export { EscPosPrinter, EscPosPrinterDiscovery, addScanDataListener };
