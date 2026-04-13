const prismaClientSingleton = () => {
  const { PrismaClient } = require('@prisma/client');
  return new PrismaClient({
    errorFormat: 'minimal',
  });
};

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>;
}

export const prisma = global.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') global.prisma = prisma;
