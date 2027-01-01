#pragma once
#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN
// Call on a serial worker queue, never on the main thread. Progress returns NO
// to cancel, and receives a negative fraction when the total size is unknown.
typedef BOOL (^YTDLProgress)(double fraction, NSString *message);
FOUNDATION_EXPORT NSDictionary<NSString *, NSString *> *YTDLFetch(
    NSString *url, NSString *directory, NSString *mode, YTDLProgress progress);
NS_ASSUME_NONNULL_END
