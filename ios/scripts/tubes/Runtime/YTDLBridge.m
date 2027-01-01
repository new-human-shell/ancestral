#include "Python.h"
#import "YTDLBridge.h"
#import <JavaScriptCore/JavaScriptCore.h>

// Only expose a fresh, isolated JavaScript context to yt-dlp's bundled EJS
// runtime. No Objective-C objects, browser storage, network, or file APIs.
static PyObject *evaluateJS(PyObject *self, PyObject *source) {
    @autoreleasepool {
        Py_ssize_t length;
        const char *utf8 = PyUnicode_AsUTF8AndSize(source, &length);
        if (!utf8) return NULL;
        NSString *script = [[NSString alloc] initWithBytes:utf8 length:length encoding:NSUTF8StringEncoding];
        JSContext *context = [[JSContext alloc] init];
        [context evaluateScript:@"globalThis.console = {log(v) { globalThis.__ytdlResult = String(v) }};"];
        [context evaluateScript:script];
        JSValue *value = context[@"__ytdlResult"];
        if (!value.isString || context.exception) {
            PyErr_SetString(PyExc_RuntimeError, "The JavaScript runtime could not read this video.");
            return NULL;
        }
        return PyUnicode_FromString(value.toString.UTF8String);
    }
}

static PyMethodDef runtimeMethods[] = {
    {"evaluate_js", evaluateJS, METH_O, NULL},
    {NULL, NULL, 0, NULL}
};

static NSString *initializePython(void) {
    NSBundle *bundle = NSBundle.mainBundle;
    NSString *home = [bundle.resourcePath stringByAppendingPathComponent:@"python"];
    NSString *stdlib = [home stringByAppendingPathComponent:@"lib/python3.13"];
    PyPreConfig pre;
    PyPreConfig_InitIsolatedConfig(&pre);
    pre.utf8_mode = 1;
    PyStatus status = Py_PreInitialize(&pre);
    if (PyStatus_Exception(status)) return @"Could not prepare the download engine.";

    PyConfig config;
    PyConfig_InitIsolatedConfig(&config);
    config.site_import = 0;
    config.write_bytecode = 0;
    config.buffered_stdio = 0;
    config.module_search_paths_set = 1;
    status = PyConfig_SetBytesString(&config, &config.home, home.fileSystemRepresentation);
    if (!PyStatus_Exception(status)) {
        // AppleFrameworkLoader looks up its .fwork paths relative to this.
        status = PyConfig_SetBytesString(&config, &config.executable, bundle.executablePath.fileSystemRepresentation);
    }
    for (NSString *path in @[stdlib, [stdlib stringByAppendingPathComponent:@"lib-dynload"],
                             [bundle.resourcePath stringByAppendingPathComponent:@"app"]]) {
        if (PyStatus_Exception(status)) break;
        wchar_t *wide = Py_DecodeLocale(path.fileSystemRepresentation, NULL);
        if (!wide) {
            status = PyStatus_NoMemory();
            break;
        }
        status = PyWideStringList_Append(&config.module_search_paths, wide);
        PyMem_RawFree(wide);
    }
    if (!PyStatus_Exception(status)) status = Py_InitializeFromConfig(&config);
    PyConfig_Clear(&config);
    if (PyStatus_Exception(status)) {
        return status.err_msg ? [NSString stringWithUTF8String:status.err_msg] : @"Could not start the download engine.";
    }
    PyObject *native = PyImport_AddModule("_ytdl_native"); // borrowed
    BOOL ready = native && PyModule_AddFunctions(native, runtimeMethods) == 0;
    PyEval_SaveThread();
    return ready ? nil : @"Could not start JavaScript support.";
}

static void releaseProgress(PyObject *capsule) {
    CFRelease(PyCapsule_GetPointer(capsule, "YTDLProgress"));
}

static PyObject *reportProgress(PyObject *capsule, PyObject *args) {
    @autoreleasepool {
        double fraction;
        const char *message;
        if (!PyArg_ParseTuple(args, "ds", &fraction, &message)) return NULL;
        YTDLProgress callback = (__bridge YTDLProgress)PyCapsule_GetPointer(capsule, "YTDLProgress");
        if (!callback) return NULL;
        return PyBool_FromLong(callback(fraction, [NSString stringWithUTF8String:message]));
    }
}

static PyMethodDef progressMethod = {"progress", reportProgress, METH_VARARGS, NULL};

static NSString *errorText(void) {
    PyObject *error = PyErr_GetRaisedException();
    PyObject *desc = error ? PyObject_Str(error) : NULL;
    const char *message = desc ? PyUnicode_AsUTF8(desc) : NULL;
    NSString *result = (message && *message) ? [NSString stringWithUTF8String:message] : @"The download engine returned no result.";
    Py_XDECREF(desc);
    Py_XDECREF(error);
    PyErr_Clear();
    return result;
}

NSDictionary<NSString *, NSString *> *YTDLFetch(NSString *url, NSString *directory,
                                                NSString *mode, YTDLProgress progress) {
    static dispatch_once_t once;
    static NSString *startupError;
    dispatch_once(&once, ^{ startupError = initializePython(); });
    if (startupError) return @{@"error": startupError};

    PyGILState_STATE state = PyGILState_Ensure();
    PyObject *module = PyImport_ImportModule("engine");
    PyObject *capsule = NULL, *callback = NULL, *result = NULL;
    if (module) {
        void *block = (__bridge_retained void *)[progress copy];
        capsule = PyCapsule_New(block, "YTDLProgress", releaseProgress);
        if (capsule) callback = PyCFunction_New(&progressMethod, capsule);
        else CFRelease(block);
    }
    if (callback) {
        // Pass data as arguments. A shared URL never becomes Python code.
        result = PyObject_CallMethod(module, "fetch", "sssO", url.UTF8String,
                                     directory.fileSystemRepresentation, mode.UTF8String, callback);
    }
    NSMutableDictionary<NSString *, NSString *> *output = [NSMutableDictionary dictionary];
    if (result && PyDict_Check(result)) {
        for (NSString *key in @[@"title", @"file", @"audio", @"error"]) {
            PyObject *item = PyDict_GetItemString(result, key.UTF8String);
            if (!item) continue;
            const char *string = PyUnicode_AsUTF8(item);
            if (string) output[key] = [NSString stringWithUTF8String:string];
        }
    }
    if (!output.count || PyErr_Occurred()) output[@"error"] = errorText();
    Py_XDECREF(result);
    Py_XDECREF(callback);
    Py_XDECREF(capsule);
    Py_XDECREF(module);
    PyGILState_Release(state);
    return output;
}
