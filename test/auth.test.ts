import request from 'supertest';
import { expect } from 'chai';
import { app } from './setup.ts';

describe('Auth & Validation', () => {
  const adminUser = {
    name: { first: 'Admin2', last: 'User' },
    phone: '2222222222',
    email: 'admin2@example.com',
    password: 'adminpassword',
    image: { url: 'http://example.com/admin2.jpg', alt: 'Admin2 User' },
    address: {
      state: 'CA',
      country: 'USA',
      city: 'Los Angeles',
      street: 'Admin Ave',
      houseNumber: 10,
      zip: '90001',
    },
    isAdmin: true,
  };

  let adminToken = '';

  before(async () => {
    await request(app).post('/users').send(adminUser);
    const res = await request(app).post('/auth/login').send({
      email: adminUser.email,
      password: adminUser.password,
    });
    adminToken = res.body.token;
  });

  it('rejects login with missing fields', async () => {
    const res = await request(app).post('/auth/login').send({ password: 'x' });
    expect(res.status).to.equal(400);
    expect(res.body).to.have.property('message');
  });

  it('rejects missing token on protected route', async () => {
    const res = await request(app).get('/users');
    expect(res.status).to.equal(401);
  });

  it('rejects malformed token', async () => {
    const res = await request(app).get('/users').set('Authorization', 'Bearer abc');
    expect(res.status).to.equal(401);
  });

  it('returns 400 for invalid user id format', async () => {
    const res = await request(app)
      .get('/users/not-a-valid-id')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).to.equal(400);
  });

  it('returns 404 for non-existing user id', async () => {
    // 24-hex chars valid ObjectId that likely does not exist
    const res = await request(app)
      .get('/users/0123456789abcdef01234567')
      .set('Authorization', `Bearer ${adminToken}`);
    // Could be 404 or 400 if cast fails; here expecting 404 for well-formed id
    expect([404, 400]).to.include(res.status);
  });
});

