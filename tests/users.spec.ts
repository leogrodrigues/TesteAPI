import { test, expect } from '@playwright/test';
import { DataFactory } from '../src/helpers/data.factory';
import { AuthHelper } from '../src/helpers/auth.helper';

test.describe('Gerenciamento de Usuários API (/usuarios)', () => {
  let token: string;

  test.beforeAll(async ({ request }) => {
    token = await AuthHelper.getAuthToken(request);
  });

test('Deve criar um usuário com sucesso (POST)', async ({ request }) => {
    const userData = DataFactory.createUserData();

    const response = await request.post('/usuarios', { data: userData });
    
    // Validações
    expect(response.status()).toBe(201);
    const body = await response.json();
    expect(body.message).toBe('Cadastro realizado com sucesso');
    expect(body._id).toBeDefined();
});

test('Deve criar um usuário SEM sucesso (POST) - Email Duplicado', async ({ request }) => {
  const userData = DataFactory.createUserData();

  await test.step('1. Primeira criação - deve ser bem-sucedida', async () => {
    const firstResponse = await request.post('/usuarios', { data: userData });
    expect(firstResponse.status()).toBe(201);
    const firstBody = await firstResponse.json();
    expect(firstBody.message).toBe('Cadastro realizado com sucesso');
    expect(firstBody._id).toBeDefined();
    });

  await test.step('2. Segunda criação com MESMO EMAIL - deve falhar', async () => {
    const secondResponse = await request.post('/usuarios', { data: userData });
        
    expect(secondResponse.status()).toBe(400);
    const secondBody = await secondResponse.json();
    expect(secondBody.message).toBe('Este email já está sendo usado');
  });
});

test('Deve listar usuários (GET)', async ({ request }) => {
    const response = await request.get('/usuarios');
    
    expect(response.ok()).toBeTruthy();
    const body = await response.json();
    expect(body.quantidade).toBeGreaterThanOrEqual(0);
    expect(Array.isArray(body.usuarios)).toBeTruthy();
});

test('Ciclo Completo: Criar, Buscar, Editar e Deletar Usuário', async ({ request }) => {
    const userData = DataFactory.createUserData();
    let userId: string;

    await test.step('1. Criar Usuário', async () => {
      const response = await request.post('/usuarios', { data: userData });
      expect(response.status()).toBe(201);
      const body = await response.json();
      userId = body._id;
    });

    await test.step('2. Buscar Usuário por ID (GET)', async () => {
      const response = await request.get(`/usuarios/${userId}`);
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.email).toBe(userData.email);
    });

    await test.step('3. Editar Usuário (PUT)', async () => {
      const newName = 'Nome Editado Playwright';
      // PUT exige token em alguns cenários do Serverest ou dados completos
      const response = await request.put(`/usuarios/${userId}`, {
        headers: { Authorization: token }, 
        data: {
          ...userData,
          nome: newName
        }
      });
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.message).toBe('Registro alterado com sucesso');
    });

    await test.step('4. Deletar Usuário (DELETE)', async () => {
      const response = await request.delete(`/usuarios/${userId}`, {
        headers: { Authorization: token } // Exige Auth
      });
      
      expect(response.status()).toBe(200);
      const body = await response.json();
      expect(body.message).toBe('Registro excluído com sucesso');
    });

    await test.step('5. Validar Exclusão', async () => {
      const response = await request.get(`/usuarios/${userId}`);
      expect(response.status()).toBe(400); // Serverest retorna 400 para user não encontrado
    });
  });

test('Deve falhar no login - Email Inválido (401)', async ({ request }) => {
  const loginData = {
    email: 'email_inexistente@teste.com',
    password: 'qualquersenha123'
  };

  const response = await request.post('/login', { data: loginData });
  
  expect(response.status()).toBe(401);
  const body = await response.json();
  expect(body.message).toBe('Email e/ou senha inválidos');
});

test('Deve falhar no login - Senha Inválida (401)', async ({ request }) => {
  // Criar usuário válido primeiro
  const userData = DataFactory.createUserData();
  const createResponse = await request.post('/usuarios', { data: userData });
  expect(createResponse.status()).toBe(201);

  // Tentar login com email correto, mas senha errada
  const loginResponse = await request.post('/login', {
    data: {
      email: userData.email,
      password: 'senha_errada_123'  // ⚠️ Senha incorreta
    }
  });

  expect(loginResponse.status()).toBe(401);
  const loginBody = await loginResponse.json();
  expect(loginBody.message).toBe('Email e/ou senha inválidos');
});


});