#import "ePOS2.h"
#import "ThePrinterManager.h"

#if RCT_NEW_ARCH_ENABLED
#import "RNEscPosPrinterSpec.h"

// The codegen base class provides emitOnScanData:. RCTEventEmitter's
// sendEventWithName: drops events when its own listener count is 0, which is
// always the case for a TurboModule whose JS side never calls addListener.
@interface EscPosPrinter : NativeEscPosPrinterSpecBase <NativeEscPosPrinterSpec, Epos2ScanDelegate, Epos2ConnectionDelegate>
{
    ThePrinterManager* objManager_;
    Epos2BarcodeScanner* barcodeScanner_;
    NSString* scannerTarget_;
}
@end
#else

#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
@interface EscPosPrinter : RCTEventEmitter <RCTBridgeModule, Epos2ScanDelegate, Epos2ConnectionDelegate>
{
    ThePrinterManager* objManager_;
    Epos2BarcodeScanner* barcodeScanner_;
    NSString* scannerTarget_;
}
@end


#endif
