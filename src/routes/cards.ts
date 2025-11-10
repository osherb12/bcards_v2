import { Router } from "express";
import * as cardController from "../controllers/CardController.ts";
import auth from "../middleware/auth.ts" // Import the authentication middleware
import validation from "../middleware/validation.ts";
import { cardCreateSchema, cardUpdateSchema } from "../validation/cardValidation.ts";

const router = Router();

// PUBLIC: Anyone can view all cards and single cards (usually)
router.get("/", cardController.getAllCards);

// PROTECTED ROUTES (require auth middleware)

// GET /cards/my-cards - Get cards of logged-in user
// Place before ":id" route to avoid route shadowing
router.get("/my-cards", auth, cardController.getMyCards);

// LIKE/UNLIKE toggle must be before ":id"
router.patch("/:id/like", auth, cardController.toggleCardLike);

// PUBLIC: get by id must come after "my-cards" to not shadow it
router.get("/:id", cardController.getCardById);

// POST /cards - Create a new card
router.post("/", auth, validation(cardCreateSchema), cardController.createCard);

// PUT /cards/:id - Update a card
router.put("/:id", auth, validation(cardUpdateSchema), cardController.updateCard);

// PATCH /cards/:id - Patch a card (e.g., like/unlike)
// Note: We need to define specific routes for liking later, but auth is necessary
router.patch("/:id", auth, validation(cardUpdateSchema), cardController.patchCard);

// DELETE /cards/:id - Delete a card
router.delete("/:id", auth, cardController.deleteCard); // ADDED: auth

export default router;
