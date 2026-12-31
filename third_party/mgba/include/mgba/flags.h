#ifndef FLAGS_H
#define FLAGS_H

#define MINIMAL_CORE 2
#define DISABLE_THREADING 1
#define M_CORE_GBA 1
#define HAVE_POPCOUNT32 1

/* Explicitly disable optional desktop/OS features */
#undef M_CORE_GB
#undef USE_PTHREADS
#undef USE_ZLIB
#undef USE_PNG
#undef USE_LIBZIP
#undef USE_LZMA
#undef USE_SQLITE3
#undef USE_DEBUGGERS
#undef USE_GDB_STUB
#undef USE_FFMPEG
#undef USE_ELF
#undef ENABLE_SCRIPTING
#undef BUILD_GL
#undef BUILD_GLES2
#undef BUILD_GLES3

#endif /* FLAGS_H */
