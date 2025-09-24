# Nest.JS

paquetes adicionales
```bash
pnpm add @nestjs/microservices @prisma/client class-validator class-transformer joi
pnpm add -D prisma
```

generar nuevo recurso
```bash
nest g res my-resource --no-spec
```

iniciar prisma
```bash
pnpm dlx prisma init
pnpm dlx prisma generate
pnpm dlx prisma migrate dev --name init
```