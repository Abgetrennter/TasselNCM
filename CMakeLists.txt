cmake_minimum_required(VERSION 3.24)
project(TasselNCM VERSION 0.1.0 LANGUAGES CXX ASM_MASM)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

# Match x64-windows-static-md (dynamic CRT /MD)
set(CMAKE_MSVC_RUNTIME_LIBRARY "MultiThreaded$<$<CONFIG:Debug>:Debug>DLL")

find_package(httplib CONFIG REQUIRED)
find_package(nlohmann_json CONFIG REQUIRED)
find_path(DETOURS_INCLUDE_DIR NAMES detours/detours.h REQUIRED)
find_library(DETOURS_LIBRARY NAMES detours REQUIRED)

add_library(tassel_core STATIC
    native/core/DataDir.cpp
    native/core/RollingLogger.cpp
    native/core/ConfigStore.cpp
    native/probe/FrontendClassifier.cpp
    native/server/MediaRegistry.cpp
    native/server/ModuleScanner.cpp
    native/server/LocalServer.cpp
    native/win32/WindowManager.cpp
    native/win32/FileDialog.cpp
)

target_include_directories(tassel_core PUBLIC
    ${CMAKE_CURRENT_SOURCE_DIR}/native
)

target_compile_definitions(tassel_core PUBLIC
    UNICODE
    _UNICODE
    WIN32_LEAN_AND_MEAN
    NOMINMAX
    _CRT_SECURE_NO_WARNINGS
)

if(MSVC)
    target_compile_options(tassel_core PUBLIC $<$<COMPILE_LANGUAGE:CXX>:/W4;/utf-8;/EHsc>)
endif()

target_link_libraries(tassel_core PUBLIC
    httplib::httplib
    nlohmann_json::nlohmann_json
    ws2_32
    bcrypt
    shell32
    ole32
    dwmapi
    comdlg32
    user32
)

add_library(msimg32 SHARED
    native/proxy/proxy.cpp
    native/proxy/proxy_jump.asm
    native/cef/CefHooks.cpp
    native/core/App.cpp
)

set_target_properties(msimg32 PROPERTIES
    OUTPUT_NAME "msimg32"
    PREFIX ""
)

target_include_directories(msimg32 PRIVATE
    ${CMAKE_CURRENT_SOURCE_DIR}/native
    ${CMAKE_CURRENT_SOURCE_DIR}/third_party/cef91
    ${DETOURS_INCLUDE_DIR}
)

target_link_libraries(msimg32 PRIVATE
    tassel_core
    ${DETOURS_LIBRARY}
    shlwapi
    dwmapi
    user32
    version
)

enable_testing()

add_executable(tassel_tests
    tests/native/test_core.cpp
)

target_link_libraries(tassel_tests PRIVATE
    tassel_core
)

add_test(NAME tassel_tests COMMAND tassel_tests)
