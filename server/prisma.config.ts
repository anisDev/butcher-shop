import { defineConfig as ormConfig } from '@prisma/orm-postgres/config'
import { definePrismaConfig } from 'prisma/config'
import { getDatabaseUrl } from './src/config.ts'

export default definePrismaConfig({
  orm: ormConfig({
    contract: './prisma/contract.prisma',
    migrations: { dir: './prisma/migrations' },
    db: { connection: getDatabaseUrl() },
  }),
})
