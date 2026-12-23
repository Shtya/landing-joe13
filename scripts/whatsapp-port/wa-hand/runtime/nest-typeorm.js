// @nestjs/typeorm stand-in. Injection is read from Class.__nest by runtime/container.js.
export const InjectRepository = () => () => undefined;
export const InjectDataSource = () => () => undefined;
export const InjectEntityManager = () => () => undefined;
export const getRepositoryToken = entity => `Repository:${entity?.name || entity}`;
// Module wiring is in lib/whatsapp/module.js; this only lets files that also declare a Nest module load.
export const TypeOrmModule = { forRoot: () => TypeOrmModule, forRootAsync: () => TypeOrmModule, forFeature: () => TypeOrmModule };
