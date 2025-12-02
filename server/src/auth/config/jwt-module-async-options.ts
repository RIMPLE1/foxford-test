import { JwtModuleOptions } from '@nestjs/jwt';

export const options: JwtModuleOptions = {
  secret: process.env.JWT_SECRET ?? 'secret',
  signOptions: {
    expiresIn: (process.env.JWT_EXP as `${number}`) ?? '5m',
  },
};
