import request from 'supertest';
import app from './app.js';


//test route racine Tom
it('GET /', async () => {
  const res = await request(app).get('/');
  expect(res.statusCode).toBe(200);
});