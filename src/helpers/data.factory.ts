import { faker } from '@faker-js/faker';

export const DataFactory = {
  createUserData() {
    return {
      nome: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(), // Normaliza para evitar erros
      password: faker.internet.password(),
      administrador: "true" // Requisito explícito do problema (string)
    };
  }
};