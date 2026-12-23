// @nestjs/platform-express stand-in: the interceptors describe what runtime/router.js should
// hand to multer, exactly as Nest's FileInterceptor/FilesInterceptor do.
export const FileInterceptor = (fieldName, localOptions) => ({ kind: 'single', fieldName, localOptions });
export const FilesInterceptor = (fieldName, maxCount, localOptions) => ({ kind: 'array', fieldName, maxCount, localOptions });
export const FileFieldsInterceptor = (uploadFields, localOptions) => ({ kind: 'fields', uploadFields, localOptions });
export const AnyFilesInterceptor = localOptions => ({ kind: 'any', localOptions });
export const NoFilesInterceptor = localOptions => ({ kind: 'none', localOptions });
