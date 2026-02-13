import { APIRequestContext, expect } from '@playwright/test';
import { DataFactory } from './data.factory';

export class AuthHelper {
  // Retorna o token de um usuário recém-criado
  static async getAuthToken(request: APIRequestContext): Promise<string> {
    // 1. Criar massa de dados
    const userData = DataFactory.createUserData();

    // 2. Criar usuário (necessário para logar)
    const createUser = await request.post('/usuarios', { data: userData });
    expect(createUser.ok()).toBeTruthy();

    // 3. Realizar Login
    const login = await request.post('/login', {
      data: {
        email: userData.email,
        password: userData.password
      }
    });
    
    expect(login.ok()).toBeTruthy();
    const responseBody = await login.json();
    return responseBody.authorization; // Retorna o token Bearer
  }
}