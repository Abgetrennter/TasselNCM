#include "core/App.h"

#ifndef WIN32_LEAN_AND_MEAN
#define WIN32_LEAN_AND_MEAN
#endif
#ifndef NOMINMAX
#define NOMINMAX
#endif
#include <Windows.h>
#include <Shlwapi.h>

#include <cwchar>

#pragma comment(linker, "/EXPORT:vSetDdrawflag=TasselProxy_vSetDdrawflag,@1")
#pragma comment(linker, "/EXPORT:AlphaBlend=TasselProxy_AlphaBlend,@2")
#pragma comment(linker, "/EXPORT:DllInitialize=TasselProxy_DllInitialize,@3")
#pragma comment(linker, "/EXPORT:GradientFill=TasselProxy_GradientFill,@4")
#pragma comment(linker, "/EXPORT:TransparentBlt=TasselProxy_TransparentBlt,@5")

extern "C" {
void* pfnTasselProxy_vSetDdrawflag = nullptr;
void* pfnTasselProxy_AlphaBlend = nullptr;
void* pfnTasselProxy_DllInitialize = nullptr;
void* pfnTasselProxy_GradientFill = nullptr;
void* pfnTasselProxy_TransparentBlt = nullptr;
}

namespace {

HMODULE g_realMsimg32 = nullptr;

bool loadRealMsimg32() {
    wchar_t sysDir[MAX_PATH]{};
    const UINT len = GetSystemDirectoryW(sysDir, MAX_PATH);
    if (len == 0 || len >= MAX_PATH - 16) {
        return false;
    }
    wcscat_s(sysDir, L"\\msimg32.dll");
    g_realMsimg32 = LoadLibraryW(sysDir);
    if (!g_realMsimg32) {
        return false;
    }

    pfnTasselProxy_vSetDdrawflag = reinterpret_cast<void*>(GetProcAddress(g_realMsimg32, "vSetDdrawflag"));
    pfnTasselProxy_AlphaBlend = reinterpret_cast<void*>(GetProcAddress(g_realMsimg32, "AlphaBlend"));
    pfnTasselProxy_DllInitialize = reinterpret_cast<void*>(GetProcAddress(g_realMsimg32, "DllInitialize"));
    pfnTasselProxy_GradientFill = reinterpret_cast<void*>(GetProcAddress(g_realMsimg32, "GradientFill"));
    pfnTasselProxy_TransparentBlt = reinterpret_cast<void*>(GetProcAddress(g_realMsimg32, "TransparentBlt"));

    return pfnTasselProxy_vSetDdrawflag &&
           pfnTasselProxy_AlphaBlend &&
           pfnTasselProxy_DllInitialize &&
           pfnTasselProxy_GradientFill &&
           pfnTasselProxy_TransparentBlt;
}

bool isCloudMusicMainProcess() {
    wchar_t exePath[MAX_PATH]{};
    if (GetModuleFileNameW(nullptr, exePath, MAX_PATH) == 0) {
        return false;
    }
    PathStripPathW(exePath);
    if (_wcsicmp(exePath, L"cloudmusic.exe") != 0) {
        return false;
    }

    if (GetEnvironmentVariableW(L"TASSEL_DISABLED", nullptr, 0) > 0) {
        return false;
    }

    const wchar_t* cmdLine = GetCommandLineW();
    if (!cmdLine) {
        return false;
    }
    // Strictly activate only in the main (browser) process.
    return wcsstr(cmdLine, L"--type=") == nullptr;
}

} // namespace

BOOL APIENTRY DllMain(HMODULE hModule, DWORD reason, LPVOID) {
    if (reason == DLL_PROCESS_ATTACH) {
        DisableThreadLibraryCalls(hModule);
        if (!loadRealMsimg32()) {
            return FALSE;
        }
        if (isCloudMusicMainProcess()) {
            tassel::App::instance().installEarlyHooks();
        }
    } else if (reason == DLL_PROCESS_DETACH) {
        if (g_realMsimg32) {
            FreeLibrary(g_realMsimg32);
            g_realMsimg32 = nullptr;
        }
    }
    return TRUE;
}
