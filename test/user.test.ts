import request from 'supertest';
import { expect } from 'chai';
import { app } from './setup.ts'; // Import the app from the test setup

describe('User API Endpoints', () => {
  let userToken: string;
  let userId: string;
  let adminToken: string;
  let adminId: string;

  const testUser = {
    name: { first: 'Test', last: 'User' },
    phone: '1234567890',
    email: 'test@example.com',
    password: 'password123',
    image: { url: 'http://example.com/test.jpg', alt: 'Test User' },
    address: {
      state: 'NY',
      country: 'USA',
      city: 'New York',
      street: 'Main St',
      houseNumber: 1,
      zip: '10001',
    },
  };

  const adminUser = {
    name: { first: 'Admin', last: 'User' },
    phone: '0987654321',
    email: 'admin@example.com',
    password: 'adminpassword',
    image: { url: 'http://example.com/admin.jpg', alt: 'Admin User' },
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

  // Register admin user and login to get admin token
  before(async () => {
    await request(app).post('/users').send(adminUser);
    const res = await request(app).post('/auth/login').send({
      email: adminUser.email,
      password: adminUser.password,
    });
    adminToken = res.body.token;
    adminId = res.body.user._id;
  });

  it('should register a new user', async () => {
    const res = await request(app).post('/users').send(testUser);
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('message', 'User registered successfully');
    expect(res.body.user).to.have.property('email', testUser.email);
    userId = res.body.user._id; // Save user ID for later tests
  });

  it('should login the user and return a token', async () => {
    const res = await request(app).post('/auth/login').send({
      email: testUser.email,
      password: testUser.password,
    });
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('token');
    expect(res.body.user).to.have.property('email', testUser.email);
    userToken = res.body.token; // Save token for authenticated requests
  });

  it('should not allow duplicate email registration', async () => {
    const res = await request(app).post('/users').send(testUser);
    expect(res.status).to.equal(409); // Conflict status
    expect(res.body).to.have.property('message', 'Conflict: User with this email or phone already exists.');
  });

  it('should get all users (admin only)', async () => {
    const res = await request(app).get('/users').set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
    // At least the two created in this file should exist
    const emails = res.body.map((u: any) => u.email);
    expect(emails).to.include.members([adminUser.email, testUser.email]);
  });

  it('should not get all users (non-admin)', async () => {
    const res = await request(app).get('/users').set('Authorization', `Bearer ${userToken}`);
    expect(res.status).to.equal(403); // Forbidden
  });

  it('should get user by ID (owner)', async () => {
    const res = await request(app).get(`/users/${userId}`).set('Authorization', `Bearer ${userToken}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('email', testUser.email);
  });

  it('should get user by ID (admin)', async () => {
    const res = await request(app).get(`/users/${userId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('email', testUser.email);
  });

  it('should not get user by ID (unauthorized)', async () => {
    const res = await request(app).get(`/users/${adminId}`).set('Authorization', `Bearer ${userToken}`);
    expect(res.status).to.equal(403); // Forbidden
  });

  it('should update user (PUT - owner)', async () => {
    const updatedName = { first: 'Updated', last: 'User' };
    const res = await request(app)
      .put(`/users/${userId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ...testUser, name: updatedName }); // Send full user object for PUT
    expect(res.status).to.equal(200);
    expect(res.body.name.first).to.equal(updatedName.first);
  });

  it('should partially update user (PATCH - owner)', async () => {
    const newPhone = '9998887777';
    const res = await request(app)
      .patch(`/users/${userId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ phone: newPhone }); // Send partial update for PATCH
    expect(res.status).to.equal(200);
    expect(res.body.phone).to.equal(newPhone);
  });

  it('should not update user (PUT - unauthorized)', async () => {
    const updatedName = { first: 'Unauthorized', last: 'User' };
    const res = await request(app)
      .put(`/users/${adminId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ ...adminUser, name: updatedName });
    expect(res.status).to.equal(403); // Forbidden
  });

  it('should not allow owner to delete self', async () => {
    const res = await request(app).delete(`/users/${userId}`).set('Authorization', `Bearer ${userToken}`);
    expect(res.status).to.equal(403);
  });

  it('should delete user (admin only)', async () => {
    const res = await request(app).delete(`/users/${userId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('message', 'User deleted');

    // Verify user is actually deleted
    const getRes = await request(app).get(`/users/${userId}`).set('Authorization', `Bearer ${adminToken}`);
    expect(getRes.status).to.equal(404);
  });

  it('should not delete user (unauthorized)', async () => {
    // Try to delete admin user with a non-existent user token
    const res = await request(app).delete(`/users/${adminId}`).set('Authorization', `Bearer ${userToken}`);
    expect(res.status).to.equal(403); // Forbidden
  });
});
