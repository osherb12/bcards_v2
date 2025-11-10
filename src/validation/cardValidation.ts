import Joi from "joi";

export const cardCreateSchema = Joi.object({
  title: Joi.string().min(2).max(100).required(),
  subtitle: Joi.string().min(2).max(150).required(),
  description: Joi.string().min(2).max(1024).required(),
  phone: Joi.string().min(7).max(20).required(),
  email: Joi.string().email({ minDomainSegments: 2 }).required(),
  web: Joi.string().uri().optional(),
  image: Joi.object({
    url: Joi.string().uri().required(),
    alt: Joi.string().min(1).max(100).required(),
  }).required(),
  address: Joi.object({
    state: Joi.string().allow('', null).optional(),
    country: Joi.string().min(2).max(50).required(),
    city: Joi.string().min(2).max(50).required(),
    street: Joi.string().min(2).max(100).required(),
    houseNumber: Joi.number().required(),
    zip: Joi.alternatives(Joi.string(), Joi.number()).optional(),
  }).required(),
});

export const cardUpdateSchema = Joi.object({
  title: Joi.string().min(2).max(100),
  subtitle: Joi.string().min(2).max(150),
  description: Joi.string().min(2).max(1024),
  phone: Joi.string().min(7).max(20),
  email: Joi.string().email({ minDomainSegments: 2 }),
  web: Joi.string().uri(),
  image: Joi.object({
    url: Joi.string().uri().required(),
    alt: Joi.string().min(1).max(100).required(),
  }),
  address: Joi.object({
    state: Joi.string().allow('', null).optional(),
    country: Joi.string().min(2).max(50),
    city: Joi.string().min(2).max(50),
    street: Joi.string().min(2).max(100),
    houseNumber: Joi.number(),
    zip: Joi.alternatives(Joi.string(), Joi.number()),
  }),
}).min(1);

