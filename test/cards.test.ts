import request from 'supertest';
import { expect } from 'chai';
import { app } from './setup.ts';

describe('Card API Endpoints', () => {
  const adminUser = {
    name: { first: 'Admin3', last: 'User' },
    phone: '3333333333',
    email: 'admin3@example.com',
    password: 'adminpassword',
    image: { url: 'http://example.com/admin3.jpg', alt: 'Admin3 User' },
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

  const businessUser = {
    name: { first: 'Biz', last: 'User' },
    phone: '4444444444',
    email: 'biz@example.com',
    password: 'bizpassword',
    image: { url: 'http://example.com/biz.jpg', alt: 'Biz User' },
    address: {
      state: 'NY',
      country: 'USA',
      city: 'New York',
      street: 'Biz St',
      houseNumber: 5,
      zip: '10002',
    },
    isBusiness: true,
  };

  const normalUser = {
    name: { first: 'Norm', last: 'User' },
    phone: '5555555555',
    email: 'norm@example.com',
    password: 'normpassword',
    image: { url: 'http://example.com/norm.jpg', alt: 'Norm User' },
    address: {
      state: 'TX',
      country: 'USA',
      city: 'Austin',
      street: 'Normal Rd',
      houseNumber: 12,
      zip: '73301',
    },
  };

  const cardPayload = {
    title: 'Test Card',
    subtitle: 'Sub',
    description: 'Desc',
    phone: '1111111111',
    email: 'card@example.com',
    web: 'http://example.com',
    image: { url: 'http://example.com/card.jpg', alt: 'Card' },
    address: {
      country: 'USA',
      city: 'NYC',
      street: 'Card St',
      houseNumber: 1,
      zip: '10001',
    },
  };

  let adminToken = '';
  let bizToken = '';
  let normToken = '';
  let bizCardId = '';
  let adminCardId = '';
  let likeUserToken = '';

  before(async () => {
    // Create users
    await request(app).post('/users').send(adminUser);
    await request(app).post('/users').send(businessUser);
    await request(app).post('/users').send(normalUser);

    // Login and get tokens
    adminToken = (await request(app).post('/auth/login').send({ email: adminUser.email, password: adminUser.password })).body.token;
    bizToken = (await request(app).post('/auth/login').send({ email: businessUser.email, password: businessUser.password })).body.token;
    const normLogin = await request(app).post('/auth/login').send({ email: normalUser.email, password: normalUser.password });
    normToken = normLogin.body.token;
    likeUserToken = normLogin.body.token;
  });

  it('should forbid non-business user from creating a card', async () => {
    const res = await request(app).post('/cards').set('Authorization', `Bearer ${normToken}`).send(cardPayload);
    expect(res.status).to.equal(403);
  });

  it('should allow business user to create a card', async () => {
    const res = await request(app).post('/cards').set('Authorization', `Bearer ${bizToken}`).send(cardPayload);
    expect(res.status).to.equal(201);
    expect(res.body).to.have.property('_id');
    bizCardId = res.body._id;
  });

  it('should validate card payload on create (400)', async () => {
    const badPayload = { ...cardPayload } as any;
    delete badPayload.title;
    const res = await request(app).post('/cards').set('Authorization', `Bearer ${bizToken}`).send(badPayload);
    expect(res.status).to.equal(400);
  });

  it('should allow admin to create a card', async () => {
    const res = await request(app).post('/cards').set('Authorization', `Bearer ${adminToken}`).send({ ...cardPayload, email: 'card2@example.com' });
    expect(res.status).to.equal(201);
    adminCardId = res.body._id;
  });

  it('should return cards of logged-in user via /my-cards', async () => {
    const res = await request(app).get('/cards/my-cards').set('Authorization', `Bearer ${bizToken}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('array');
    expect(res.body.length).to.be.greaterThan(0);
  });

  it('should get card by ID', async () => {
    const res = await request(app).get(`/cards/${bizCardId}`);
    expect(res.status).to.equal(200);
    expect(res.body).to.have.property('_id', bizCardId);
  });

  it('should return 400 for invalid card id format', async () => {
    const res = await request(app).get('/cards/not-a-valid-id');
    expect(res.status).to.equal(400);
  });

  it('owner can update card (PUT)', async () => {
    const res = await request(app)
      .put(`/cards/${bizCardId}`)
      .set('Authorization', `Bearer ${bizToken}`)
      .send({ ...cardPayload, title: 'Updated Title' });
    expect(res.status).to.equal(200);
    expect(res.body.title).to.equal('Updated Title');
  });

  it('non-owner cannot update card (PUT)', async () => {
    const res = await request(app)
      .put(`/cards/${bizCardId}`)
      .set('Authorization', `Bearer ${normToken}`)
      .send({ ...cardPayload, title: 'Hacker Title' });
    expect(res.status).to.equal(403);
  });

  it('admin can update any card (PUT)', async () => {
    const res = await request(app)
      .put(`/cards/${bizCardId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ...cardPayload, title: 'Admin Updated' });
    expect(res.status).to.equal(200);
    expect(res.body.title).to.equal('Admin Updated');
  });

  it('owner can patch card (PATCH)', async () => {
    const res = await request(app)
      .patch(`/cards/${bizCardId}`)
      .set('Authorization', `Bearer ${bizToken}`)
      .send({ subtitle: 'Patched Sub' });
    expect(res.status).to.equal(200);
    expect(res.body.subtitle).to.equal('Patched Sub');
  });

  it('should validate card payload on update (400)', async () => {
    const res = await request(app)
      .put(`/cards/${bizCardId}`)
      .set('Authorization', `Bearer ${bizToken}`)
      .send({ image: { url: 'http://x', alt: '' } }); // invalid alt
    expect(res.status).to.equal(400);
  });

  it('should toggle like/unlike on a card', async () => {
    // Like
    const likeRes = await request(app)
      .patch(`/cards/${bizCardId}/like`)
      .set('Authorization', `Bearer ${likeUserToken}`)
      .send();
    expect(likeRes.status).to.equal(200);
    expect(likeRes.body.likes).to.include.members([]); // presence checked below by count change

    // Verify liked by length > 0
    const getAfterLike = await request(app).get(`/cards/${bizCardId}`);
    expect(getAfterLike.status).to.equal(200);
    expect(getAfterLike.body.likes.length).to.be.greaterThan(0);

    // Unlike
    const unlikeRes = await request(app)
      .patch(`/cards/${bizCardId}/like`)
      .set('Authorization', `Bearer ${likeUserToken}`)
      .send();
    expect(unlikeRes.status).to.equal(200);
    const getAfterUnlike = await request(app).get(`/cards/${bizCardId}`);
    expect(getAfterUnlike.status).to.equal(200);
    expect(getAfterUnlike.body.likes.length).to.equal(0);
  });

  it('non-owner cannot patch card (PATCH)', async () => {
    const res = await request(app)
      .patch(`/cards/${bizCardId}`)
      .set('Authorization', `Bearer ${normToken}`)
      .send({ subtitle: 'Nope' });
    expect(res.status).to.equal(403);
  });

  it('non-owner cannot delete card', async () => {
    const res = await request(app)
      .delete(`/cards/${bizCardId}`)
      .set('Authorization', `Bearer ${normToken}`);
    expect(res.status).to.equal(403);
  });

  it('owner can delete card', async () => {
    const res = await request(app)
      .delete(`/cards/${bizCardId}`)
      .set('Authorization', `Bearer ${bizToken}`);
    expect(res.status).to.equal(200);
  });

  it('admin can delete own card', async () => {
    const res = await request(app)
      .delete(`/cards/${adminCardId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).to.equal(200);
  });
});
