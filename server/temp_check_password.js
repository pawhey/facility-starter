import bcrypt from 'bcryptjs';

const hash = '$2a$10$Zff02KrnYJnisXa6Dqf0MeXEIdbIbGwZENJ2kXIXcARqAPSFtgLPC';
const passwords = ['admin123', 'password', '123456', 'test', '123', '1234', 'qwerty', 'letmein'];

passwords.forEach(pwd => {
  const ok = bcrypt.compareSync(pwd, hash);
  console.log(`${pwd}: ${ok}`);
});