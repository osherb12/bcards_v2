//controllers/CardController
import { type Request, type Response } from "express";
import * as cardService from "../services/Cards.ts"; // Import card service
import { type IAuthRequest } from "../types/types.ts"; // Import the authenticated request type

// Placeholder for error handling
const handleError = (res: Response, error: any) => {
    // Check for Mongoose CastError (e.g., invalid ObjectId)
    if (error.name === "CastError") {
        return res.status(400).json({ message: "Invalid ID format." });
    }
    return res.status(500).json({ message: "Internal Server Error" });
};

// GET /cards
export const getAllCards = async (req: Request, res: Response) => {
    try {
        const cards = await cardService.findAllCards();
        res.status(200).json(cards);
    } catch (error) {
        handleError(res, error);
    }
};

// GET /cards/my-cards (Requires Auth)
export const getMyCards = async (req: IAuthRequest, res: Response) => {
    try {
        const userId = req.user?._id; 
        
        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        const myCards = await cardService.findCardsByUserId(userId);
        res.status(200).json(myCards);
    } catch (error) {
        handleError(res, error);
    }
};

// GET /cards/:id
export const getCardById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        
        // ✨ NEW CHECK: Ensure ID exists
        if (!id) {
            return res.status(400).json({ message: "Card ID is required." });
        }
        
        const card = await cardService.findCardById(id);
        
        if (!card) {
            return res.status(404).json({ message: "Card not found" });
        }
        
        res.status(200).json(card);
    } catch (error) {
        handleError(res, error);
    }
};

// POST /cards (Requires Auth)
export const createCard = async (req: IAuthRequest, res: Response) => {
    try {
        const cardData = req.body;
        const userId = req.user?._id; // From auth
        const isAdmin = req.user?.isAdmin;
        const isBusiness = (req.user as any)?.isBusiness;

        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }
        // Authorization: Only business users or admins can create cards
        if (!isAdmin && !isBusiness) {
            return res.status(403).json({ message: "Forbidden: Only business users or admins can create cards." });
        }

        const newCard = await cardService.createCard(cardData, userId);
        res.status(201).json(newCard);
    } catch (error) {
        handleError(res, error);
    }
};

// PUT /cards/:id (Requires Auth)
export const updateCard = async (req: IAuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const cardData = req.body;
        const userId = req.user?._id;
        const isAdmin = req.user?.isAdmin;

        // ✨ NEW CHECK: Ensure ID exists
        if (!id) {
            return res.status(400).json({ message: "Card ID is required." });
        }
        
        // AUTH CHECK: Must be authenticated
        if (!userId) { 
            return res.status(401).json({ message: "Authentication required for this action." });
        }

        // Authorization: Must be owner or admin
        const existing = await cardService.findCardById(id);
        if (!existing) {
            return res.status(404).json({ message: "Card not found" });
        }
        if (!isAdmin && existing.userId.toString() !== userId) {
            return res.status(403).json({ message: "Forbidden: You can only update your own cards." });
        }

        const updatedCard = await cardService.updateCard(id, cardData); 
        
        if (!updatedCard) {
            return res.status(404).json({ message: "Card not found" });
        }
        
        res.status(200).json(updatedCard);
    } catch (error) {
        handleError(res, error);
    }
};

// PATCH /cards/:id - General Patch (Requires Auth)
export const patchCard = async (req: IAuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const updateData = req.body; 
        const userId = req.user?._id;
        const isAdmin = req.user?.isAdmin;
        
        // ✨ NEW CHECK: Ensure ID exists
        if (!id) {
            return res.status(400).json({ message: "Card ID is required." });
        }

        // AUTH CHECK: Must be authenticated
        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        // Authorization: Must be owner or admin
        const existing = await cardService.findCardById(id);
        if (!existing) {
            return res.status(404).json({ message: "Card not found" });
        }
        if (!isAdmin && existing.userId.toString() !== userId) {
            return res.status(403).json({ message: "Forbidden: You can only modify your own cards." });
        }

        const updatedCard = await cardService.updateCard(id, updateData);
        
        if (!updatedCard) {
            return res.status(404).json({ message: "Card not found" });
        }
        
        res.status(200).json(updatedCard);
    } catch (error) {
        handleError(res, error);
    }
};

// PATCH /cards/:id/like - Specialized route for liking (Requires Auth)
export const toggleCardLike = async (req: IAuthRequest, res: Response) => {
    try {
        const { id } = req.params; // Card ID
        const userId = req.user?._id; // User ID from token
        
        // ✨ NEW CHECK: Ensure ID exists
        if (!id) {
            return res.status(400).json({ message: "Card ID is required." });
        }
        
        // AUTH CHECK: Must be authenticated
        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        // 1. Get the current card
        const card = await cardService.findCardById(id);
        if (!card) {
            return res.status(404).json({ message: "Card not found" });
        }

        let updatedCard;
        // 2. Check if the user has already liked the card
        if (card.likes.includes(userId)) {
            // UNLIKE
            updatedCard = await cardService.unlikeCard(id, userId); 
        } else {
            // LIKE
            updatedCard = await cardService.likeCard(id, userId); 
        }
        
        if (!updatedCard) {
            return res.status(404).json({ message: "Card update failed" });
        }

        // Return the updated card
        res.status(200).json(updatedCard);
    } catch (error) {
        handleError(res, error);
    }
};

// DELETE /cards/:id (Requires Auth)
export const deleteCard = async (req: IAuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user?._id;
        const isAdmin = req.user?.isAdmin;

        // ✨ NEW CHECK: Ensure ID exists
        if (!id) {
            return res.status(400).json({ message: "Card ID is required." });
        }

        // AUTH CHECK: Must be authenticated
        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        // Authorization: Must be owner or admin
        const existing = await cardService.findCardById(id);
        if (!existing) {
            return res.status(404).json({ message: "Card not found" });
        }
        if (!isAdmin && existing.userId.toString() !== userId) {
            return res.status(403).json({ message: "Forbidden: You can only delete your own cards." });
        }

        const deletedCard = await cardService.deleteCard(id);
        
        if (!deletedCard) {
            return res.status(404).json({ message: "Card not found" });
        }
        
        res.status(200).json({ message: "Card deleted successfully", card: deletedCard });
    } catch (error) {
        handleError(res, error);
    }
};
